/**
 * Newton Attendance Optimiser - Isolated Content Script
 *
 * Runs in the ISOLATED world at document_start.
 *
 * Responsibilities:
 * - Detect active course context from URL & SPA navigation.
 * - Signal readiness to in-page observer to flush buffered responses.
 * - Listen for validated window.postMessage payloads from the inpage-observer.
 * - Relay validated attendance data to the background service worker.
 * - Drive automated pagination if running in a managed inactive background tab (?autoSync=true).
 */

import { extractCourseHash, isNewtonPortalUrl, isValidCourseHash } from '../utils/courseDetector.js';
import { ENDPOINT_TYPES, matchApprovedEndpoint } from '../utils/endpointMatcher.js';
import { initNewtonThemeSystem } from './themeInjector.js';

console.log('[Newton ContentScript] Content script loaded in isolated world.');

// Initialize weather theme system on Newton portal
initNewtonThemeSystem();

let lastDispatchedHash = null;
let lastObservedUrl = window.location.href;

// ==========================================
// 1. Course Hash Navigation Detection
// ==========================================
function inspectAndReportCourseContext() {
  const currentUrl = window.location.href;

  if (!isNewtonPortalUrl(currentUrl)) return;

  const courseHash = extractCourseHash(currentUrl);
  if (!courseHash || courseHash === lastDispatchedHash) return;

  chrome.runtime.sendMessage(
    {
      type: 'COURSE_HASH_DETECTED',
      payload: {
        courseHash,
        url: currentUrl,
        timestamp: new Date().toISOString()
      }
    },
    (response) => {
      if (!chrome.runtime.lastError && response?.status === 'success') {
        lastDispatchedHash = courseHash;
      }
    }
  );
}

inspectAndReportCourseContext();
window.addEventListener('popstate', inspectAndReportCourseContext);
window.addEventListener('hashchange', inspectAndReportCourseContext);

const observer = new MutationObserver(() => {
  if (window.location.href !== lastObservedUrl) {
    lastObservedUrl = window.location.href;
    inspectAndReportCourseContext();
  }
});

function attachMutationObserver() {
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    });
  }
}
attachMutationObserver();

setInterval(() => {
  if (window.location.href !== lastObservedUrl) {
    lastObservedUrl = window.location.href;
    inspectAndReportCourseContext();
  }
}, 2000);

// ==========================================
// 2. Receive Observer Messages from MAIN World
// ==========================================
const VALID_ENDPOINT_VALUES = new Set(Object.values(ENDPOINT_TYPES));

window.addEventListener('message', (event) => {
  if (event.origin !== window.location.origin) {
    return;
  }

  const message = event.data;
  if (!message || message.source !== 'NEWTON_OBSERVER_V1') {
    return;
  }

  const { endpointType, courseHash, data, url, timestamp } = message;

  if (!VALID_ENDPOINT_VALUES.has(endpointType)) {
    return;
  }

  if (!isValidCourseHash(courseHash)) {
    return;
  }

  if (!data || typeof data !== 'object') {
    return;
  }

  console.log(
    `[Newton ContentScript] Received ${endpointType} for course ${courseHash}. Forwarding to service worker.`
  );

  chrome.runtime.sendMessage(
    {
      type: 'CAPTURED_API_RESPONSE',
      payload: {
        endpointType,
        courseHash,
        data,
        url,
        timestamp: timestamp || new Date().toISOString()
      }
    },
    (response) => {
      if (chrome.runtime.lastError) {
        console.warn(
          '[Newton ContentScript] Error relaying captured data to background:',
          chrome.runtime.lastError.message
        );
      } else if (response?.status === 'success') {
        console.log(
          `[Newton ContentScript] Service worker confirmed storage of ${endpointType}.`
        );
      }
    }
  );
});

// Signal readiness to in-page observer so any early-buffered responses are immediately flushed
try {
  window.postMessage({ source: 'NEWTON_CONTENT_SCRIPT_READY' }, window.location.origin);
} catch {
  // Ignore
}

// ==========================================
// 3. Automated Pagination Driver (Background Sync Mode)
// ==========================================
const isAutoSyncTab =
  window.location.search.includes('autoSync=true') ||
  window.location.hash.includes('auto-sync');

if (isAutoSyncTab) {
  console.log('[Newton ContentScript] Running in autoSync mode for background collection.');

  // 1. Detect if redirected to login/signin
  const currentPath = window.location.pathname.toLowerCase();
  if (currentPath.includes('/login') || currentPath.includes('/signin')) {
    chrome.runtime.sendMessage({
      type: 'BACKGROUND_COLLECTION_LOGIN_REQUIRED',
      payload: { url: window.location.href }
    });
  }

  let hasMorePages = true;
  let scrollAttempts = 0;
  const MAX_SCROLL_ATTEMPTS = 150;
  const INACTIVITY_TIMEOUT_MS = 25000;
  const MAX_TOTAL_DURATION_MS = 120000;
  const autoSyncStartedAt = Date.now();
  let lastBatchAt = Date.now();
  let lastNextUrl = null;
  let isFallbackFetching = false;
  let inTabWatchdog = null;

  function clearAllSyncTimers() {
    if (inTabWatchdog) {
      clearTimeout(inTabWatchdog);
      inTabWatchdog = null;
    }
    if (paginationInterval) {
      clearInterval(paginationInterval);
    }
  }

  // In-tab inactivity watchdog timer: resets whenever a lecture_all batch arrives
  // so 200+ lecture courses are not aborted mid-sync, while capped by MAX_TOTAL_DURATION_MS.
  function resetInTabWatchdog() {
    if (inTabWatchdog) {
      clearTimeout(inTabWatchdog);
      inTabWatchdog = null;
    }
    if (!hasMorePages) return;

    const elapsed = Date.now() - autoSyncStartedAt;
    const remainingCap = Math.max(0, MAX_TOTAL_DURATION_MS - elapsed);
    const delay = Math.min(INACTIVITY_TIMEOUT_MS, remainingCap);

    inTabWatchdog = setTimeout(() => {
      if (hasMorePages) {
        console.warn('[Newton ContentScript] In-tab watchdog reached inactivity limit. Signaling timeout.');
        clearAllSyncTimers();
        const courseHash = extractCourseHash(window.location.href);
        chrome.runtime.sendMessage({
          type: 'BACKGROUND_COLLECTION_TIMEOUT',
          payload: { courseHash, url: window.location.href }
        });
      }
    }, delay);
  }

  function findScrollContainers() {
    const candidates = [];

    // 1. Check known styled-components class or semantic selectors
    const tagged = document.querySelectorAll(
      'div[class*="sc-3fcd8b21-0"], div[class*="past-lectures"], div[class*="scroll"], div[class*="Lectures"]'
    );
    for (const el of tagged) {
      if (el.scrollHeight > el.clientHeight && el.clientHeight > 0) {
        candidates.push(el);
      }
    }

    // 2. Scan all div/main/section elements with computed overflow auto/scroll
    // Avoids depending exclusively on generated CSS class names
    const generalElements = document.querySelectorAll('div, main, section');
    for (const el of generalElements) {
      if (el.scrollHeight > el.clientHeight && el.clientHeight > 0) {
        try {
          const style = window.getComputedStyle(el);
          const oY = style.overflowY;
          const o = style.overflow;
          if (oY === 'auto' || oY === 'scroll' || o === 'auto' || o === 'scroll') {
            if (!candidates.includes(el)) {
              candidates.push(el);
            }
          }
        } catch {
          // Ignore
        }
      }
    }

    return candidates;
  }

  function relayCapturedLecturePayload(data, sourceUrl) {
    const match = matchApprovedEndpoint(sourceUrl, window.location.origin);
    if (!match || match.endpointType !== ENDPOINT_TYPES.LECTURE_ALL) return;

    chrome.runtime.sendMessage(
      {
        type: 'CAPTURED_API_RESPONSE',
        payload: {
          endpointType: match.endpointType,
          courseHash: match.courseHash,
          data,
          url: sourceUrl,
          timestamp: new Date().toISOString()
        }
      },
      () => {
        if (chrome.runtime?.lastError) {
          /* ignore */
        }
      }
    );
  }

  /**
   * Background-tab stall fallback:
   * Chromium/Brave can throttle requestAnimationFrame and IntersectionObserver in
   * inactive tabs (often stalling infinite scroll around ~100-150 records).
   * If scrolling has not produced a batch for >3.5s and we have a validated next URL
   * from Newton's own lecture/all response, fetch the remaining pages directly using
   * the browser's same-origin session credentials.
   */
  async function fetchNextPageIfStalled() {
    if (!hasMorePages || isFallbackFetching || !lastNextUrl) return;
    if (Date.now() - lastBatchAt < 3500) return;

    const validated = matchApprovedEndpoint(lastNextUrl, window.location.origin);
    if (!validated || validated.endpointType !== ENDPOINT_TYPES.LECTURE_ALL) {
      return;
    }

    isFallbackFetching = true;
    try {
      while (hasMorePages && lastNextUrl) {
        const currentNext = lastNextUrl;
        const nextMatch = matchApprovedEndpoint(currentNext, window.location.origin);
        if (!nextMatch || nextMatch.endpointType !== ENDPOINT_TYPES.LECTURE_ALL) {
          break;
        }

        const resp = await fetch(currentNext, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' }
        });

        if (resp.status === 401 || resp.status === 403) {
          chrome.runtime.sendMessage({
            type: 'BACKGROUND_COLLECTION_LOGIN_REQUIRED',
            payload: { url: window.location.href }
          });
          hasMorePages = false;
          clearAllSyncTimers();
          break;
        }

        if (!resp.ok) {
          break;
        }

        const data = await resp.json();
        lastBatchAt = Date.now();
        lastNextUrl = data?.next || null;
        resetInTabWatchdog();
        relayCapturedLecturePayload(data, currentNext);

        if (!data?.next) {
          hasMorePages = false;
          clearAllSyncTimers();
          break;
        }

        // Brief polite pause between sequential pages
        await new Promise((r) => setTimeout(r, 200));
      }
    } catch {
      // Allow scroll/retry loop to continue if transient error occurred
    } finally {
      isFallbackFetching = false;
    }
  }

  function triggerPagination() {
    if (!hasMorePages || scrollAttempts >= MAX_SCROLL_ATTEMPTS) return;

    const containers = findScrollContainers();
    let didAttemptAction = false;

    for (const el of containers) {
      try {
        // Nudge slightly up if already at bottom so scroll/IntersectionObserver re-fires
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4 && el.scrollHeight > el.clientHeight + 50) {
          el.scrollTop = Math.max(0, el.scrollHeight - el.clientHeight - 120);
        }
        el.scrollTop = el.scrollHeight;
        // Dispatch bubbling scroll event so React onScroll handler catches it on component root
        el.dispatchEvent(new Event('scroll', { bubbles: true, cancelable: false }));
        didAttemptAction = true;
      } catch {}
    }

    // Fallback: window / document scroll
    try {
      const docHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
      if (docHeight > window.innerHeight) {
        window.scrollTo(0, docHeight);
        window.dispatchEvent(new Event('scroll', { bubbles: true, cancelable: false }));
        didAttemptAction = true;
      }
    } catch {}

    // Also look for "Load More" button by text or class
    try {
      const buttons = Array.from(document.querySelectorAll('button'));
      const loadMoreBtn = buttons.find((b) => {
        const cls = (b.className || '').toLowerCase();
        const txt = (b.textContent || '').trim().toLowerCase();
        return (
          cls.includes('load-more') ||
          cls.includes('loadmore') ||
          txt.includes('load more') ||
          txt.includes('load-more')
        );
      });
      if (loadMoreBtn && !loadMoreBtn.disabled) {
        loadMoreBtn.click();
        didAttemptAction = true;
      }
    } catch {}

    if (didAttemptAction) {
      scrollAttempts++;
    }

    // Trigger next-URL stall recovery if DOM scrolling stalled in background tab
    if (lastNextUrl && Date.now() - lastBatchAt >= 3500) {
      fetchNextPageIfStalled();
    }
  }

  // Listen for captured lecture_all responses in this tab
  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (msg?.source === 'NEWTON_OBSERVER_V1' && msg?.endpointType === ENDPOINT_TYPES.LECTURE_ALL) {
      const payload = msg.data;
      lastBatchAt = Date.now();
      if (payload && payload.next !== null && payload.next !== undefined) {
        hasMorePages = true;
        lastNextUrl = payload.next;
        resetInTabWatchdog();
        // Schedule next scroll after React updates DOM
        setTimeout(() => {
          triggerPagination();
        }, 400);
      } else if (payload && payload.next === null) {
        hasMorePages = false;
        lastNextUrl = null;
        clearAllSyncTimers();
      }
    }
  });

  // Initial trigger after DOM loads in case Newton needs initial scroll
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(triggerPagination, 1000);
  });
  setTimeout(triggerPagination, 2000);

  // Periodic backup trigger in case a scroll event was missed or throttled
  const paginationInterval = setInterval(() => {
    if (!hasMorePages || scrollAttempts >= MAX_SCROLL_ATTEMPTS) {
      clearInterval(paginationInterval);
      return;
    }
    triggerPagination();
  }, 1500);

  resetInTabWatchdog();
}
