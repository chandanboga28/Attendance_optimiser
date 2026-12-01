/**
 * Newton Attendance Optimiser - Collection Coordinator
 * Manages automated background collection of complete lecture records
 * via managed inactive background tabs without user disruption.
 */

export const COORDINATOR_CONFIG = {
  COOLDOWN_MS: 2 * 60 * 60 * 1000,         // 2 hours after successful collection
  TIMEOUT_MS: 25 * 1000,                   // 25 seconds inactivity/stall timeout
  MAX_COLLECTION_DURATION_MS: 120 * 1000,  // 2 minutes absolute ceiling for large courses
  INITIAL_BACKOFF_MS: 30 * 1000,           // 30 seconds initial backoff on failure
  MAX_BACKOFF_MS: 30 * 60 * 1000,          // 30 minutes maximum backoff
  MAX_RETRIES: 3                           // Maximum retry attempts before extended backoff
};

export const COLLECTION_STATUS = {
  IDLE: 'idle',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  LOGIN_REQUIRED: 'login_required'
};

export class CollectionCoordinator {
  constructor(storageServiceInstance, chromeApi = (typeof chrome !== 'undefined' ? chrome : globalThis.chrome), customConfig = {}) {
    this.storageService = storageServiceInstance;
    this.chrome = chromeApi;
    this.config = { ...COORDINATOR_CONFIG, ...customConfig };

    // In-memory mutex and tracking: courseHash -> session
    this.activeCollections = new Map();

    // Hook browser tab cleanup listeners if chrome.tabs is available
    this._initBrowserListeners();
  }

  _initBrowserListeners() {
    if (!this.chrome?.tabs) return;

    if (this.chrome.tabs.onRemoved?.addListener) {
      this.chrome.tabs.onRemoved.addListener((tabId) => {
        return this.handleTabClosed(tabId);
      });
    }

    if (this.chrome.tabs.onUpdated?.addListener) {
      this.chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
        if (changeInfo.url) {
          return this.handleTabUrlChanged(tabId, changeInfo.url);
        }
      });
    }
  }

  /**
   * Evaluates whether background collection should run for a course.
   * @param {string} courseHash
   * @param {object} courseData - Current stored course data
   * @param {number} [currentTime=Date.now()]
   * @returns {{ shouldRun: boolean, reason: string }}
   */
  shouldTriggerCollection(courseHash, courseData, currentTime = Date.now()) {
    if (!courseHash || typeof courseHash !== 'string') {
      return { shouldRun: false, reason: 'Invalid course hash' };
    }

    // 1. One active collection per course (mutex lock)
    if (this.activeCollections.has(courseHash)) {
      return { shouldRun: false, reason: 'Collection already active for this course' };
    }

    const metadata = courseData?.collectionMetadata || {
      lastSuccessfulSyncAt: null,
      cooldownUntil: null,
      lastAttemptAt: null,
      status: COLLECTION_STATUS.IDLE,
      failureCount: 0,
      syncedSelfPerformanceTotal: null,
      isCatalogComplete: false
    };

    const lectures = courseData?.lectures || { records: [], count: 0, isComplete: false };
    const selfPerf = courseData?.selfPerformance;

    // Detect if new lectures were conducted:
    // Compare latest selfPerformance.total_lectures with the previously stored synced value.
    // This strictly avoids comparing disparate datasets (e.g. selfPerformance 164 vs lectures 177).
    const currentSelfPerfTotal = typeof selfPerf?.total_lectures === 'number' ? selfPerf.total_lectures : null;
    const lastSyncedTotal = typeof metadata.syncedSelfPerformanceTotal === 'number'
      ? metadata.syncedSelfPerformanceTotal
      : null;

    const hasNewLectures = Boolean(
      currentSelfPerfTotal !== null &&
      lastSyncedTotal !== null &&
      currentSelfPerfTotal > lastSyncedTotal
    );

    // 2. Exponential backoff check if previous attempt failed
    if (metadata.failureCount > 0 && metadata.lastAttemptAt) {
      const lastAttempt = new Date(metadata.lastAttemptAt).getTime();
      const cfg = this.config || COORDINATOR_CONFIG;
      const backoffDuration = Math.min(
        cfg.INITIAL_BACKOFF_MS * Math.pow(2, metadata.failureCount - 1),
        cfg.MAX_BACKOFF_MS
      );
      if (currentTime - lastAttempt < backoffDuration) {
        return {
          shouldRun: false,
          reason: `In backoff cooldown after failure (${Math.round((backoffDuration - (currentTime - lastAttempt)) / 1000)}s remaining)`
        };
      }
    }

    // 3. Cooldown check if previously completed
    if (metadata.cooldownUntil && !hasNewLectures) {
      const cooldownTime = new Date(metadata.cooldownUntil).getTime();
      if (currentTime < cooldownTime) {
        return {
          shouldRun: false,
          reason: `Collection is in cooldown until ${metadata.cooldownUntil}`
        };
      }
    }

    // 4. Data completeness check
    // Never consider record count alone sufficient proof of a successful background sync.
    // Both metadata.lastSuccessfulSyncAt and metadata.isCatalogComplete === true are required.
    const hasSuccessfulSync = Boolean(metadata.lastSuccessfulSyncAt && metadata.isCatalogComplete === true);

    const records = Array.isArray(lectures.records) ? lectures.records : [];

    // Treat missing, undefined, null, or invalid attended values as unconfirmed,
    // while excluding records where attendance_waived === true.
    const hasUnknownRecords = records.some(
      (r) => typeof r.attended !== 'boolean' && r.attendance_waived !== true
    );

    if (lectures.isComplete && hasSuccessfulSync && !hasNewLectures && !hasUnknownRecords) {
      return {
        shouldRun: false,
        reason: 'Complete verified lecture data already stored'
      };
    }

    return {
      shouldRun: true,
      reason: hasNewLectures
        ? `New lectures detected via self_performance (${currentSelfPerfTotal} > ${lastSyncedTotal})`
        : !lectures.isComplete
        ? `Incomplete lecture records (${records.length}/${lectures.count || 0})`
        : !hasSuccessfulSync
        ? 'Initial background synchronization required'
        : 'Stale unconfirmed attendance records require refresh'
    };
  }

  /**
   * Spawns an inactive background tab to load the past lectures page.
   * The student's active tab is untouched.
   * @param {string} courseHash
   * @returns {Promise<{ started: boolean, tabId?: number, reason?: string }>}
   */
  async startCollection(courseHash) {
    if (this.activeCollections.has(courseHash)) {
      return { started: false, reason: 'Collection already running for this course' };
    }

    if (!this.chrome?.tabs?.create) {
      return { started: false, reason: 'Chrome tabs API not available' };
    }

    const pastLecturesUrl = `https://my.newtonschool.co/course/${courseHash}/past-lectures?autoSync=true`;

    return new Promise((resolve) => {
      // Create tab with active: false so the student's current view is never interrupted
      this.chrome.tabs.create(
        {
          url: pastLecturesUrl,
          active: false
        },
        async (tab) => {
          if (this.chrome.runtime?.lastError || !tab?.id) {
            const err = this.chrome.runtime?.lastError?.message || 'Failed to create background tab';
            await this._recordAttempt(courseHash, false, err);
            resolve({ started: false, reason: err });
            return;
          }

          const tabId = tab.id;

          const session = {
            courseHash,
            tabId,
            startedAt: Date.now(),
            timeoutId: null,
            batchesReceived: 0,
            expectedCount: null,
            lastBatchAt: null
          };

          this.activeCollections.set(courseHash, session);
          this._scheduleWatchdog(courseHash);

          if (this.storageService?.setActiveSession) {
            await this.storageService.setActiveSession({
              courseHash,
              tabId,
              startedAt: session.startedAt
            });
          }
          await this._updateStatus(courseHash, COLLECTION_STATUS.RUNNING);

          resolve({ started: true, tabId });
        }
      );
    });
  }

  /**
   * Handles tab closure (manual student closure or browser crash).
   * @param {number} tabId
   */
  async handleTabClosed(tabId) {
    for (const [courseHash, session] of this.activeCollections.entries()) {
      if (session.tabId === tabId) {
        clearTimeout(session.timeoutId);
        this.activeCollections.delete(courseHash);
        if (this.storageService?.clearActiveSession) {
          await this.storageService.clearActiveSession();
        }
        await this._recordAttempt(courseHash, false, 'Background tab closed prematurely');
        break;
      }
    }
  }

  /**
   * Handles URL changes on the background tab (e.g. login redirection).
   * @param {number} tabId
   * @param {string} url
   */
  async handleTabUrlChanged(tabId, url) {
    for (const [courseHash, session] of this.activeCollections.entries()) {
      if (session.tabId === tabId) {
        if (url.includes('/login') || url.includes('/signin')) {
          clearTimeout(session.timeoutId);
          this.activeCollections.delete(courseHash);
          this._closeTabSafely(tabId);
          if (this.storageService?.clearActiveSession) {
            await this.storageService.clearActiveSession();
          }
          await this._updateStatus(courseHash, COLLECTION_STATUS.LOGIN_REQUIRED, 'Newton login required');
        }
        break;
      }
    }
  }

  /**
   * Directly handles login requirement notification.
   * @param {string} courseHash
   */
  async handleLoginRequired(courseHash) {
    const session = this.activeCollections.get(courseHash);
    if (session) {
      clearTimeout(session.timeoutId);
      this.activeCollections.delete(courseHash);
      this._closeTabSafely(session.tabId);
      if (this.storageService?.clearActiveSession) {
        await this.storageService.clearActiveSession();
      }
    }
    await this._updateStatus(courseHash, COLLECTION_STATUS.LOGIN_REQUIRED, 'Newton login required');
  }

  /**
   * Handles explicit error reporting during collection.
   * @param {string} courseHash
   * @param {string} reason
   */
  async handleCollectionError(courseHash, reason) {
    const session = this.activeCollections.get(courseHash);
    if (session) {
      clearTimeout(session.timeoutId);
      this.activeCollections.delete(courseHash);
      this._closeTabSafely(session.tabId);
      if (this.storageService?.clearActiveSession) {
        await this.storageService.clearActiveSession();
      }
    }
    await this._recordAttempt(courseHash, false, reason);
  }

  /**
   * Watchdog timeout: closes tab and logs failure if network or rendering stalls.
   * @param {string} courseHash
   */
  async handleTimeout(courseHash) {
    const session = this.activeCollections.get(courseHash);
    if (!session) return;

    if (session.timeoutId) {
      clearTimeout(session.timeoutId);
    }
    this.activeCollections.delete(courseHash);
    if (this.storageService?.clearActiveSession) {
      await this.storageService.clearActiveSession();
    }
    this._closeTabSafely(session.tabId);
    await this._recordAttempt(courseHash, false, 'Collection timed out after 25s');
  }

  /**
   * Schedules or resets the inactivity watchdog timer for an active collection.
   * Ensures active progress across large courses (200+ lectures) isn't killed at 25s
   * while bounding total duration by MAX_COLLECTION_DURATION_MS.
   * @param {string} courseHash
   */
  _scheduleWatchdog(courseHash) {
    const session = this.activeCollections.get(courseHash);
    if (!session) return;

    if (session.timeoutId) {
      clearTimeout(session.timeoutId);
      session.timeoutId = null;
    }

    const cfg = this.config || COORDINATOR_CONFIG;
    const inactivityMs = cfg.TIMEOUT_MS;
    const maxDurationMs = cfg.MAX_COLLECTION_DURATION_MS || COORDINATOR_CONFIG.MAX_COLLECTION_DURATION_MS;
    const elapsed = Date.now() - (session.startedAt || Date.now());
    const remainingCap = Math.max(0, maxDurationMs - elapsed);
    const delayMs = Math.min(inactivityMs, remainingCap);

    const timeoutId = setTimeout(() => {
      this.handleTimeout(courseHash);
    }, delayMs);
    if (timeoutId && typeof timeoutId.unref === 'function') {
      timeoutId.unref();
    }
    session.timeoutId = timeoutId;
  }

  /**
   * Called when the in-page observer or content script forwards a lecture_all payload.
   * Tracks batch progress, refreshes the inactivity watchdog, and checks completion.
   * @param {string} courseHash
   * @param {object} payload - Captured API response
   * @returns {Promise<boolean>} True if collection is complete and verified
   */
  async handleBatchReceived(courseHash, payload) {
    const session = this.activeCollections.get(courseHash);
    if (!session) return false;

    session.batchesReceived += 1;
    session.lastBatchAt = Date.now();
    if (typeof payload.count === 'number') {
      session.expectedCount = payload.count;
    }

    // Verify completion
    const isComplete = await this.verifyCompletion(courseHash, payload);
    if (isComplete) {
      await this.finishCollection(courseHash);
      return true;
    }

    // Active progress received: reset inactivity watchdog so multi-page loads don't prematurely time out
    this._scheduleWatchdog(courseHash);
    return false;
  }

  /**
   * Rigorous completion verification.
   * Does not close merely on count >= records.
   * @param {string} courseHash
   * @param {object} [lastPayload]
   * @returns {Promise<boolean>}
   */
  async verifyCompletion(courseHash, lastPayload = null) {
    if (!this.storageService) return false;

    // If lastPayload is provided, check pagination end signal from DRF API
    if (lastPayload && lastPayload.next !== null && lastPayload.next !== undefined) {
      return false;
    }

    const courseData = await this.storageService.getCourseAttendanceData(courseHash);
    const lectures = courseData?.lectures;
    if (!lectures || !Array.isArray(lectures.records)) {
      return false;
    }

    const expectedCount = typeof lectures.count === 'number' ? lectures.count : 0;
    const loadedRecords = lectures.records;

    // 1. Expected count verified
    if (expectedCount > 0) {
      if (loadedRecords.length < expectedCount) {
        return false;
      }
    } else if (lastPayload?.count === 0 && loadedRecords.length === 0) {
      // Edge case: 0 lectures course
    } else {
      return false;
    }

    // 2. Next must be null
    if (lectures.next !== null && lectures.next !== undefined) {
      return false;
    }

    // 3. Duplicate check
    const uniqueHashes = new Set(loadedRecords.map((r) => r.hash));
    if (uniqueHashes.size !== loadedRecords.length) {
      return false;
    }

    return true;
  }

  /**
   * Completes collection, persists cooldown, and closes the background tab.
   * @param {string} courseHash
   */
  async finishCollection(courseHash) {
    const session = this.activeCollections.get(courseHash);
    if (session) {
      clearTimeout(session.timeoutId);
      this.activeCollections.delete(courseHash);
      this._closeTabSafely(session.tabId);
    }
    if (this.storageService?.clearActiveSession) {
      await this.storageService.clearActiveSession();
    }

    const now = new Date();
    const cooldownMs = (this.config || COORDINATOR_CONFIG).COOLDOWN_MS;
    const cooldownUntil = new Date(now.getTime() + cooldownMs);

    const courseData = (await this.storageService?.getCourseAttendanceData(courseHash)) || {};
    const currentTotal = typeof courseData?.selfPerformance?.total_lectures === 'number'
      ? courseData.selfPerformance.total_lectures
      : null;

    await this._recordAttempt(courseHash, true, null, cooldownUntil.toISOString(), currentTotal);
  }

  /**
   * Restores active collection session from storage on Service Worker startup.
   * Handles watchdog cleanup even if Chrome suspended the service worker mid-collection.
   */
  async restoreActiveCollections() {
    if (!this.storageService?.getActiveSession) return;
    try {
      const savedSession = await this.storageService.getActiveSession();
      if (!savedSession || !savedSession.courseHash) return;

      const elapsed = Date.now() - (savedSession.startedAt || 0);
      const timeoutMs = (this.config || COORDINATOR_CONFIG).TIMEOUT_MS;

      if (elapsed >= timeoutMs) {
        // Expired while service worker was suspended -> close tab and cleanup immediately
        this._closeTabSafely(savedSession.tabId);
        if (this.storageService?.clearActiveSession) {
          await this.storageService.clearActiveSession();
        }
        await this._recordAttempt(
          savedSession.courseHash,
          false,
          'Collection timed out during service worker suspension'
        );
      } else {
        // Still within watchdog window: restore session and set watchdog for remaining time
        const remainingMs = timeoutMs - elapsed;
        const timeoutId = setTimeout(() => {
          this.handleTimeout(savedSession.courseHash);
        }, remainingMs);
        if (timeoutId && typeof timeoutId.unref === 'function') {
          timeoutId.unref();
        }

        this.activeCollections.set(savedSession.courseHash, {
          courseHash: savedSession.courseHash,
          tabId: savedSession.tabId,
          startedAt: savedSession.startedAt,
          timeoutId,
          batchesReceived: 0,
          expectedCount: null,
          lastBatchAt: null
        });
      }
    } catch {
      /* ignore */
    }
  }

  /**
   * Resets login required status if user navigates authenticated on active tab.
   * @param {string} courseHash
   */
  async resetLoginStatus(courseHash) {
    if (!this.storageService) return;
    try {
      const courseData = (await this.storageService.getCourseAttendanceData(courseHash)) || {};
      if (courseData.collectionMetadata?.status === COLLECTION_STATUS.LOGIN_REQUIRED) {
        courseData.collectionMetadata.status = COLLECTION_STATUS.IDLE;
        courseData.collectionMetadata.lastFailureReason = null;
        await this.storageService.saveCollectionMetadata(courseHash, courseData.collectionMetadata);
      }
    } catch {
      /* ignore */
    }
  }

  /**
   * Safely closes a tab without throwing if already closed.
   * @param {number} tabId
   */
  _closeTabSafely(tabId) {
    if (tabId && this.chrome?.tabs?.remove) {
      try {
        const res = this.chrome.tabs.remove(tabId, () => {
          if (this.chrome.runtime?.lastError) {
            /* no-op */
          }
        });
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch {
        /* no-op */
      }
    }
  }

  async _recordAttempt(courseHash, success, errorReason = null, cooldownUntil = null, syncedSelfPerfTotal = null) {
    if (!this.storageService) return;

    try {
      const courseData = (await this.storageService.getCourseAttendanceData(courseHash)) || {};
      const metadata = courseData.collectionMetadata || {
        lastSuccessfulSyncAt: null,
        cooldownUntil: null,
        lastAttemptAt: null,
        status: COLLECTION_STATUS.IDLE,
        failureCount: 0,
        syncedSelfPerformanceTotal: null,
        isCatalogComplete: false
      };

      const nowIso = new Date().toISOString();
      metadata.lastAttemptAt = nowIso;

      if (success) {
        metadata.status = COLLECTION_STATUS.COMPLETED;
        metadata.lastSuccessfulSyncAt = nowIso;
        metadata.cooldownUntil = cooldownUntil;
        metadata.failureCount = 0;
        metadata.lastFailureReason = null;
        metadata.isCatalogComplete = true;
        if (typeof syncedSelfPerfTotal === 'number') {
          metadata.syncedSelfPerformanceTotal = syncedSelfPerfTotal;
        }
      } else {
        metadata.status = COLLECTION_STATUS.FAILED;
        metadata.failureCount = (metadata.failureCount || 0) + 1;
        metadata.lastFailureReason = errorReason;
      }

      await this.storageService.saveCollectionMetadata(courseHash, metadata);
    } catch {
      /* ignore storage errors during cleanup */
    }
  }

  async _updateStatus(courseHash, status, reason = null) {
    if (!this.storageService) return;
    try {
      const courseData = (await this.storageService.getCourseAttendanceData(courseHash)) || {};
      const metadata = courseData.collectionMetadata || {
        lastSuccessfulSyncAt: null,
        cooldownUntil: null,
        lastAttemptAt: null,
        status: COLLECTION_STATUS.IDLE,
        failureCount: 0
      };
      metadata.status = status;
      if (reason) metadata.lastFailureReason = reason;
      await this.storageService.saveCollectionMetadata(courseHash, metadata);
    } catch {
      /* ignore */
    }
  }
}
