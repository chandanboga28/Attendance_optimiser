/**
 * Newton Attendance Optimiser - Endpoint Matcher Utility
 * Strictly matches and validates the four approved Newton attendance API endpoints.
 */

import { isValidCourseHash, isNewtonPortalUrl } from './courseDetector.js';

export const ENDPOINT_TYPES = {
  SELF_PERFORMANCE: 'self_performance',
  LECTURE_ALL: 'lecture_all',
  CALENDAR_ENTITY_ALL: 'calendar_entity_all',
  LEARNING_COURSE_ALL: 'learning_course_all'
};

// Strict regex patterns for the 4 approved endpoints
const ENDPOINT_PATTERNS = [
  {
    type: ENDPOINT_TYPES.SELF_PERFORMANCE,
    regex: /^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/self_performance\/?$/
  },
  {
    type: ENDPOINT_TYPES.LECTURE_ALL,
    regex: /^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/lecture\/all\/?$/
  },
  {
    type: ENDPOINT_TYPES.CALENDAR_ENTITY_ALL,
    regex: /^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/calendar_entity\/all\/?$/
  },
  {
    type: ENDPOINT_TYPES.LEARNING_COURSE_ALL,
    regex: /^\/api\/v2\/course\/h\/([a-zA-Z0-9_-]+)\/learning_course\/all\/?$/
  }
];

/**
 * Matches a request URL against the 4 approved endpoints.
 * @param {string} url - Target URL (absolute or relative)
 * @param {string} [baseOrigin='https://my.newtonschool.co']
 * @returns {{endpointType: string, courseHash: string, pathname: string}|null}
 */
export function matchApprovedEndpoint(url, baseOrigin = 'https://my.newtonschool.co') {
  if (!url || typeof url !== 'string') return null;

  try {
    const parsed = new URL(url, baseOrigin);

    // If an absolute URL with a host is provided, ensure it's a Newton portal domain
    if (parsed.hostname && !isNewtonPortalUrl(parsed.href)) {
      return null;
    }

    const pathname = parsed.pathname;

    for (const pattern of ENDPOINT_PATTERNS) {
      const match = pathname.match(pattern.regex);
      if (match && match[1]) {
        const candidateHash = match[1].trim();
        if (isValidCourseHash(candidateHash)) {
          return {
            endpointType: pattern.type,
            courseHash: candidateHash,
            pathname
          };
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}
