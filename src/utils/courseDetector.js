/**
 * Newton Attendance Optimiser - Course Detection Utilities
 */

const NEWTON_DOMAINS = ['newtonschool.co', 'my.newtonschool.co'];

/**
 * Checks if a given URL is a Newton portal domain.
 * @param {string} url
 * @returns {boolean}
 */
export function isNewtonPortalUrl(url) {
  try {
    if (!url || typeof url !== 'string') return false;
    const parsed = new URL(url);
    return NEWTON_DOMAINS.some(
      (domain) => parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

/**
 * Validates that a course hash matches expected alphanumeric/slug format.
 * Newton course hashes are typically alphanumeric identifiers (e.g., '97b4lmwd3sb2').
 * @param {string} hash
 * @returns {boolean}
 */
export function isValidCourseHash(hash) {
  if (!hash || typeof hash !== 'string') return false;
  const HASH_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;
  return HASH_REGEX.test(hash.trim());
}

/**
 * Extracts the course hash from a Newton URL.
 * Supports:
 * - https://my.newtonschool.co/course/{course_hash}/details
 * - https://my.newtonschool.co/course/{course_hash}/lecture/...
 * - https://my.newtonschool.co/course/{course_hash}
 *
 * @param {string} url
 * @returns {string|null}
 */
export function extractCourseHash(url) {
  try {
    if (!url || typeof url !== 'string') return null;
    if (!isNewtonPortalUrl(url)) return null;

    const parsed = new URL(url);
    const match = parsed.pathname.match(/\/course\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      const candidate = match[1].trim();
      if (isValidCourseHash(candidate)) {
        return candidate;
      }
    }
    return null;
  } catch {
    return null;
  }
}
