/**
 * Newton Attendance Optimiser - In-Page Network Observer
 *
 * Runs in the MAIN world at document_start.
 * Passively observes legitimate frontend fetch and XMLHttpRequest responses.
 *
 * SAFETY & INTEGRITY POLICY:
 * - Transparent passthrough: original fetch/XHR behavior is strictly preserved.
 * - Response stream cloning: uses response.clone() so page stream is not consumed.
 * - Zero credential inspection: never inspects or captures request headers, cookies, or auth tokens.
 * - Strictly scoped: matches only the 4 approved Newton API endpoints.
 */

import { matchApprovedEndpoint } from '../utils/endpointMatcher.js';

(function () {
  'use strict';

  if (window.__NEWTON_ATTENDANCE_OBSERVER_INJECTED__) {
    return;
  }
  window.__NEWTON_ATTENDANCE_OBSERVER_INJECTED__ = true;

  console.log('[Newton InpageObserver] Network observer initialized in MAIN world.');

  const MAX_PAYLOAD_BYTES = 5 * 1024 * 1024; // 5 MB safety limit
  const capturedBuffer = [];

  /**
   * Safely dispatches captured response to the isolated content script via postMessage.
   * Also buffers responses so early requests are never lost before relay mounts.
   */
  function dispatchCapturedData(endpointType, courseHash, data, url) {
    try {
      if (!data) return;

      const payload = {
        source: 'NEWTON_OBSERVER_V1',
        endpointType,
        courseHash,
        data,
        url,
        timestamp: new Date().toISOString()
      };

      // 1. Buffer for guaranteed delivery upon relay handshake
      capturedBuffer.push(payload);
      if (capturedBuffer.length > 20) {
        capturedBuffer.shift(); // Keep buffer bounded
      }

      console.log(
        `[Newton InpageObserver] Captured ${endpointType} for course ${courseHash}. Relaying via postMessage.`
      );

      // 2. Dispatch immediately to window listener
      window.postMessage(payload, window.location.origin);
    } catch {
      // Fail silently to never break Newton web portal
    }
  }

  // Listen for handshake from isolated content script to flush any buffered responses
  window.addEventListener('message', (event) => {
    try {
      if (event.origin !== window.location.origin) return;
      if (event.data?.source === 'NEWTON_CONTENT_SCRIPT_READY') {
        console.log(
          `[Newton InpageObserver] Relay ready handshake received. Flushing buffer (${capturedBuffer.length} items)...`
        );
        for (const item of capturedBuffer) {
          window.postMessage(item, window.location.origin);
        }
      }
    } catch {
      // Fail silently
    }
  });

  // ==========================================
  // 1. Observe window.fetch
  // ==========================================
  if (typeof window.fetch === 'function') {
    const originalFetch = window.fetch;

    window.fetch = async function (...args) {
      const response = await originalFetch.apply(this, args);

      try {
        const input = args[0];
        const requestUrl =
          typeof input === 'string'
            ? input
            : input && typeof input.url === 'string'
            ? input.url
            : '';

        if (requestUrl && response && response.status === 200) {
          const match = matchApprovedEndpoint(requestUrl, window.location.origin);
          if (match) {
            response
              .clone()
              .json()
              .then((jsonData) => {
                dispatchCapturedData(
                  match.endpointType,
                  match.courseHash,
                  jsonData,
                  requestUrl
                );
              })
              .catch(() => {});
          }
        }
      } catch {
        // Observer error must never interrupt original fetch
      }

      return response;
    };
  }

  // ==========================================
  // 2. Observe XMLHttpRequest
  // ==========================================
  if (typeof window.XMLHttpRequest === 'function') {
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (method, url, ...rest) {
      try {
        this.__newtonTargetUrl =
          typeof url === 'string' ? url : url && url.href ? url.href : String(url || '');
      } catch {
        // Ignore
      }
      return originalOpen.apply(this, [method, url, ...rest]);
    };

    XMLHttpRequest.prototype.send = function (...args) {
      try {
        const handleXhrCompletion = () => {
          try {
            if (this.status === 200) {
              const targetUrl = this.__newtonTargetUrl || this.responseURL;
              if (targetUrl) {
                const match = matchApprovedEndpoint(targetUrl, window.location.origin);
                if (match) {
                  let responseData = null;

                  // Defensively read response without throwing InvalidStateError on responseType === 'json'
                  if (this.response && typeof this.response === 'object') {
                    responseData = this.response;
                  } else if (typeof this.responseText === 'string') {
                    try {
                      responseData = JSON.parse(this.responseText);
                    } catch {}
                  }

                  if (responseData) {
                    dispatchCapturedData(
                      match.endpointType,
                      match.courseHash,
                      responseData,
                      targetUrl
                    );
                  }
                }
              }
            }
          } catch {
            // Silently swallow
          }
        };

        this.addEventListener('load', handleXhrCompletion);
      } catch {
        // Ignore
      }

      return originalSend.apply(this, args);
    };
  }
})();
