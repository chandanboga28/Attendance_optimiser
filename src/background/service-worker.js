/**
 * Newton Attendance Optimiser - Background Service Worker
 */

import { isValidCourseHash, isNewtonPortalUrl, extractCourseHash } from '../utils/courseDetector.js';
import { storageService } from '../services/storageService.js';
import { validator } from '../utils/validator.js';
import { ENDPOINT_TYPES } from '../utils/endpointMatcher.js';
import { CollectionCoordinator, COLLECTION_STATUS } from '../services/collectionCoordinator.js';

console.log('[Newton ServiceWorker] Service worker initialized.');

export const coordinator = new CollectionCoordinator(storageService);

// Restore any active collection session across MV3 service worker suspensions
coordinator.restoreActiveCollections().catch((err) => {
  console.warn('[Newton ServiceWorker] Failed to restore collection session:', err);
});

chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Newton ServiceWorker] Extension installed/updated. Reason:', details.reason);
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'COURSE_HASH_DETECTED') {
    handleCourseHashDetected(message.payload, sender)
      .then((result) => sendResponse(result))
      .catch((error) => {
        console.error('[Newton ServiceWorker] Error processing course hash:', error);
        sendResponse({ status: 'error', reason: error.message || 'Internal error' });
      });
    return true;
  }

  if (message?.type === 'CAPTURED_API_RESPONSE') {
    handleCapturedApiResponse(message.payload, sender)
      .then((result) => sendResponse(result))
      .catch((error) => {
        console.error('[Newton ServiceWorker] Error ingesting captured response:', error);
        sendResponse({ status: 'error', reason: error.message || 'Internal error' });
      });
    return true;
  }

  if (message?.type === 'GET_COURSE_DIAGNOSTICS') {
    handleGetDiagnostics()
      .then((result) => sendResponse(result))
      .catch((error) => {
        sendResponse({ status: 'error', reason: error.message });
      });
    return true;
  }

  if (message?.type === 'BACKGROUND_COLLECTION_LOGIN_REQUIRED') {
    const courseHash = extractCourseHash(message.payload?.url || '') || '';
    if (courseHash) {
      coordinator.handleLoginRequired(courseHash)
        .then(() => sendResponse({ status: 'ok' }))
        .catch(() => sendResponse({ status: 'error' }));
      return true;
    }
    sendResponse({ status: 'ignored', reason: 'Missing course hash' });
    return false;
  }

  if (message?.type === 'BACKGROUND_COLLECTION_TIMEOUT') {
    const courseHash = message.payload?.courseHash || extractCourseHash(message.payload?.url || '');
    if (courseHash) {
      coordinator.handleTimeout(courseHash)
        .then(() => sendResponse({ status: 'ok' }))
        .catch(() => sendResponse({ status: 'error' }));
      return true;
    }
    sendResponse({ status: 'ignored', reason: 'Missing course hash' });
    return false;
  }

  if (message?.type === 'GET_COLLECTION_STATUS') {
    const courseHash = message.payload?.courseHash;
    const session = courseHash ? coordinator.activeCollections.get(courseHash) : null;
    sendResponse({
      status: 'ok',
      isRunning: Boolean(session),
      session: session ? { courseHash: session.courseHash, startedAt: session.startedAt, batches: session.batchesReceived } : null
    });
    return false;
  }

  if (message?.type === 'TRIGGER_BACKGROUND_COLLECTION') {
    const courseHash = message.payload?.courseHash;
    if (!isValidCourseHash(courseHash)) {
      sendResponse({ status: 'error', reason: 'Invalid course hash' });
      return false;
    }
    coordinator.startCollection(courseHash)
      .then((result) => sendResponse({ status: 'ok', result }))
      .catch((err) => sendResponse({ status: 'error', reason: err.message }));
    return true;
  }

  if (message?.type === 'ENSURE_BACKGROUND_COLLECTION') {
    const courseHash = message.payload?.courseHash;
    if (!isValidCourseHash(courseHash)) {
      sendResponse({ status: 'error', reason: 'Invalid course hash' });
      return false;
    }
    storageService.getCourseAttendanceData(courseHash)
      .then((courseData) => {
        const check = coordinator.shouldTriggerCollection(courseHash, courseData);
        if (check.shouldRun) {
          return coordinator.startCollection(courseHash).then((result) => ({
            status: 'ok',
            triggered: true,
            reason: check.reason,
            result
          }));
        }
        return {
          status: 'ok',
          triggered: false,
          reason: check.reason
        };
      })
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ status: 'error', reason: err.message }));
    return true;
  }

  if (message?.type === 'THEME_CHANGED') {
    const newTheme = message.theme;
    if (typeof chrome !== 'undefined' && chrome.tabs?.query) {
      chrome.tabs.query({}, (tabs) => {
        for (const tab of tabs || []) {
          if (tab?.id) {
            try {
              chrome.tabs.sendMessage(tab.id, { type: 'THEME_CHANGED', theme: newTheme }, () => {
                if (chrome.runtime?.lastError) { /* ignore */ }
              });
            } catch {}
          }
        }
      });
    }
    sendResponse({ status: 'ok', broadcasted: true });
    return false;
  }

  sendResponse({ status: 'ignored', reason: 'Unknown message type' });
  return false;
});

async function handleCourseHashDetected(payload, sender) {
  const { courseHash, url, timestamp } = payload || {};

  const senderUrl = sender.tab?.url || sender.url || sender.origin || url || '';
  if (!isNewtonPortalUrl(senderUrl)) {
    return { status: 'rejected', reason: 'Untrusted origin' };
  }

  if (!isValidCourseHash(courseHash)) {
    return { status: 'rejected', reason: 'Invalid course hash format' };
  }

  const isAutoSyncTab = senderUrl.includes('autoSync=true') || Boolean(url?.includes('autoSync=true'));

  // Background autoSync tabs must not overwrite active student course context or trigger duplicate collections
  if (isAutoSyncTab) {
    return { status: 'ignored', reason: 'Background auto-sync tab' };
  }

  const currentContext = await storageService.getCourseContext();
  let updated = false;
  if (currentContext.courseHash !== courseHash) {
    await storageService.setCourseContext(
      courseHash,
      url || senderUrl,
      timestamp || new Date().toISOString()
    );
    updated = true;
    console.log(`[Newton ServiceWorker] Active course context switched to: ${courseHash}`);
  }

  // Load course data to check whether background collection is required
  const courseData = await storageService.getCourseAttendanceData(courseHash);

  // If user was previously in LOGIN_REQUIRED, but is now browsing the course on their active tab, clear LOGIN_REQUIRED
  if (courseData?.collectionMetadata?.status === COLLECTION_STATUS.LOGIN_REQUIRED) {
    await coordinator.resetLoginStatus(courseHash);
  }

  const check = coordinator.shouldTriggerCollection(courseHash, courseData);
  logCollectionEvaluation(courseHash, check, courseData, 'course_detected');
  if (check.shouldRun) {
    console.log(`[Newton ServiceWorker] Triggering automatic background collection for ${courseHash}: ${check.reason}`);
    coordinator.startCollection(courseHash).catch((err) => {
      console.error('[Newton ServiceWorker] Failed to start background collection:', err);
    });
  }

  return { status: 'success', courseHash, updated, collectionTriggered: check.shouldRun };
}

async function handleCapturedApiResponse(payload, sender) {
  const { endpointType, courseHash, data, url, timestamp } = payload || {};

  const senderUrl = sender.tab?.url || sender.url || sender.origin || url || '';
  if (!isNewtonPortalUrl(senderUrl)) {
    console.warn('[Newton ServiceWorker] Dropped response from untrusted sender:', senderUrl);
    return { status: 'rejected', reason: 'Untrusted sender' };
  }

  if (!isValidCourseHash(courseHash)) {
    console.warn('[Newton ServiceWorker] Dropped response with invalid course hash:', courseHash);
    return { status: 'rejected', reason: 'Invalid course hash' };
  }

  const validation = validator.validateByEndpoint(endpointType, data);
  if (!validation.isValid) {
    console.warn(
      `[Newton ServiceWorker] Schema validation failed for ${endpointType}:`,
      validation.errors
    );
    return { status: 'rejected', reason: 'Schema validation failed', errors: validation.errors };
  }

  const updatedCourseData = await storageService.saveCapturedEndpoint(
    courseHash,
    endpointType,
    data,
    timestamp || new Date().toISOString()
  );

  console.log(
    `[Newton ServiceWorker] Successfully stored ${endpointType} for course ${courseHash}. Total stored:`,
    {
      lectures: updatedCourseData.lectures?.records?.length || 0,
      calendar: updatedCourseData.calendar?.count || 0,
      learningCourse: updatedCourseData.learningCourse?.count || 0
    }
  );

  // If lecture records received, inform coordinator of batch progress and completion check
  if (endpointType === ENDPOINT_TYPES.LECTURE_ALL) {
    await coordinator.handleBatchReceived(courseHash, data);
  }

  // If self_performance received, check if total lectures increased and triggers a sync
  if (endpointType === ENDPOINT_TYPES.SELF_PERFORMANCE) {
    const check = coordinator.shouldTriggerCollection(courseHash, updatedCourseData);
    logCollectionEvaluation(courseHash, check, updatedCourseData, 'self_performance');
    if (check.shouldRun) {
      console.log(`[Newton ServiceWorker] self_performance triggered background collection for ${courseHash}: ${check.reason}`);
      coordinator.startCollection(courseHash).catch((err) => {
        console.error('[Newton ServiceWorker] Failed to start background collection:', err);
      });
    }
  }

  return { status: 'success', endpointType, courseHash };
}

async function handleGetDiagnostics() {
  const context = await storageService.getCourseContext();
  if (!context.courseHash) {
    return { status: 'no_course', courseContext: context, courseData: null };
  }

  const courseData = await storageService.getCourseAttendanceData(context.courseHash);
  return {
    status: 'ok',
    courseContext: context,
    courseData
  };
}

/**
 * Diagnostic logger for collection evaluation.
 * Never logs sensitive authentication data, tokens, or cookies.
 */
function logCollectionEvaluation(courseHash, check, courseData, triggerSource = 'navigation') {
  const metadata = courseData?.collectionMetadata;
  const lectures = courseData?.lectures;
  const records = Array.isArray(lectures?.records) ? lectures.records : [];

  let confirmedAttendanceCount = 0;
  let unknownAttendanceCount = 0;
  let waivedCount = 0;

  for (const r of records) {
    if (r.attendance_waived === true) {
      waivedCount++;
    } else if (typeof r.attended === 'boolean') {
      confirmedAttendanceCount++;
    } else {
      unknownAttendanceCount++;
    }
  }

  console.log(`[Newton ServiceWorker] Collection evaluation [${triggerSource}]:`, {
    courseHash,
    shouldRun: check.shouldRun,
    reason: check.reason,
    isComplete: Boolean(lectures?.isComplete),
    lastSuccessfulSyncAt: metadata?.lastSuccessfulSyncAt || null,
    isCatalogComplete: Boolean(metadata?.isCatalogComplete),
    totalRecords: records.length,
    confirmedAttendanceCount,
    unknownAttendanceCount,
    waivedCount
  });
}
