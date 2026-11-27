/**
 * Newton Attendance Optimiser - API Client
 *
 * Responsibilities:
 * - Dispatches authenticated HTTP requests to Newton portal API endpoints.
 * - Relies strictly on browser-managed session context (credentials: 'include').
 *
 * SECURITY POLICY:
 * - Zero token storage, zero credential hardcoding.
 * - Never extracts tokens from localStorage, sessionStorage, or document.cookie.
 * - Never prints or leaks credentials in console or storage.
 */

const BASE_URL = 'https://my.newtonschool.co';

export const newtonApi = {
  /**
   * Fetches self-performance (overall attendance data) for a given course hash.
   * Endpoint: GET /api/v2/course/h/{course_hash}/self_performance/
   *
   * @param {string} courseHash - Alphanumeric course hash
   * @param {typeof fetch} [fetchFn=fetch] - Injectable fetch implementation for testing
   * @returns {Promise<{ok: boolean, status: number, data?: object, error?: string, diagnostics: object}>}
   */
  async fetchSelfPerformance(courseHash, fetchFn = fetch) {
    if (!courseHash || typeof courseHash !== 'string') {
      return {
        ok: false,
        status: 0,
        error: 'No valid course hash provided',
        diagnostics: {
          httpStatus: 0,
          isSuccess: false,
          reason: 'MISSING_OR_INVALID_COURSE_HASH'
        }
      };
    }

    const endpoint = `${BASE_URL}/api/v2/course/h/${encodeURIComponent(courseHash.trim())}/self_performance/`;

    try {
      const response = await fetchFn(endpoint, {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json'
        }
      });

      const status = response.status;

      // Handle non-2xx responses defensively
      if (!response.ok) {
        let authCategory = 'standard_error';
        if (status === 401 || status === 403) {
          authCategory = 'unauthorized_or_forbidden';
        } else if (status === 404) {
          authCategory = 'course_not_found';
        }

        return {
          ok: false,
          status,
          error: `API request returned HTTP ${status}`,
          diagnostics: {
            httpStatus: status,
            isSuccess: false,
            endpoint: '/api/v2/course/h/{course_hash}/self_performance/',
            authCategory
          }
        };
      }

      // Parse JSON defensively
      let json;
      try {
        json = await response.json();
      } catch (jsonErr) {
        return {
          ok: false,
          status,
          error: 'Failed to parse response body as JSON',
          diagnostics: {
            httpStatus: status,
            isSuccess: false,
            parseError: true
          }
        };
      }

      // Safe diagnostics extraction (no personal identifying info)
      const hasTotalLectures = typeof json?.total_lectures === 'number';
      const hasLecturesAttended = typeof json?.total_lectures_attended === 'number';

      return {
        ok: true,
        status,
        data: json,
        diagnostics: {
          httpStatus: status,
          isSuccess: true,
          hasExpectedAttendanceFields: hasTotalLectures && hasLecturesAttended,
          fieldsDetected: {
            total_lectures: hasTotalLectures,
            total_lectures_attended: hasLecturesAttended
          },
          topLevelKeyCount: Object.keys(json || {}).length
        }
      };
    } catch (networkErr) {
      return {
        ok: false,
        status: 0,
        error: networkErr.message || 'Network request failed',
        diagnostics: {
          httpStatus: 0,
          isSuccess: false,
          networkError: true,
          message: networkErr.message
        }
      };
    }
  }
};
