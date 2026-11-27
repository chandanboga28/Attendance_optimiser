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
import { ENDPOINT_TYPES } from '../utils/endpointMatcher.js';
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
  const MAX_SCROLL_ATTEMPTS = 50;

  // In-tab watchdog timer: If collection has not completed within 25 seconds,
  // notify service worker to guarantee prompt cleanup even if service worker was idle.
  const inTabWatchdog = setTimeout(() => {
    if (hasMorePages) {
      console.warn('[Newton ContentScript] In-tab watchdog reached 25s. Signaling timeout.');
      const courseHash = extractCourseHash(window.location.href);
      chrome.runtime.sendMessage({
        type: 'BACKGROUND_COLLECTION_TIMEOUT',
        payload: { courseHash, url: window.location.href }
      });
    }
  }, 25000);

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

  function triggerPagination() {
    if (!hasMorePages || scrollAttempts >= MAX_SCROLL_ATTEMPTS) return;
    scrollAttempts++;

    const containers = findScrollContainers();
    let scrolled = false;

    for (const el of containers) {
      try {
        el.scrollTop = el.scrollHeight;
        // Dispatch bubbling scroll event so React onScroll handler catches it on component root
        el.dispatchEvent(new Event('scroll', { bubbles: true, cancelable: false }));
        scrolled = true;
      } catch {}
    }

    // Fallback: window / document scroll
    try {
      window.scrollTo(0, document.documentElement.scrollHeight || document.body.scrollHeight);
      window.dispatchEvent(new Event('scroll', { bubbles: true, cancelable: false }));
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
      }
    } catch {}
  }

  // Listen for captured lecture_all responses in this tab
  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (msg?.source === 'NEWTON_OBSERVER_V1' && msg?.endpointType === ENDPOINT_TYPES.LECTURE_ALL) {
      const payload = msg.data;
      if (payload && payload.next !== null && payload.next !== undefined) {
        hasMorePages = true;
        // Schedule next scroll after React updates DOM
        setTimeout(() => {
          triggerPagination();
        }, 400);
      } else if (payload && payload.next === null) {
        hasMorePages = false;
        clearTimeout(inTabWatchdog);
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
}
