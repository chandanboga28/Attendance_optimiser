import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractCourseHash,
  isValidCourseHash,
  isNewtonPortalUrl
} from '../src/utils/courseDetector.js';

test('isNewtonPortalUrl recognizes valid Newton domains', () => {
  assert.equal(isNewtonPortalUrl('https://my.newtonschool.co/course/123'), true);
  assert.equal(isNewtonPortalUrl('https://newtonschool.co/dashboard'), true);
  assert.equal(isNewtonPortalUrl('https://portal.newtonschool.co/'), true);
  assert.equal(isNewtonPortalUrl('https://evil-newtonschool.co/'), false);
  assert.equal(isNewtonPortalUrl('https://google.com'), false);
  assert.equal(isNewtonPortalUrl('not-a-url'), false);
  assert.equal(isNewtonPortalUrl(null), false);
});

test('isValidCourseHash validates course hash formats', () => {
  assert.equal(isValidCourseHash('97b4lmwd3sb2'), true);
  assert.equal(isValidCourseHash('course_123_abc'), true);
  assert.equal(isValidCourseHash('a-b-c-1'), true);
  assert.equal(isValidCourseHash(''), false);
  assert.equal(isValidCourseHash('abc'), false); // Too short (< 4 chars)
  assert.equal(isValidCourseHash('has space'), false);
  assert.equal(isValidCourseHash('<script>'), false);
  assert.equal(isValidCourseHash(null), false);
});

test('extractCourseHash correctly extracts hash from example URL', () => {
  const exampleUrl = 'https://my.newtonschool.co/course/97b4lmwd3sb2/details';
  const extracted = extractCourseHash(exampleUrl);
  assert.equal(extracted, '97b4lmwd3sb2');
});

test('extractCourseHash supports various Newton course routes', () => {
  assert.equal(
    extractCourseHash('https://my.newtonschool.co/course/97b4lmwd3sb2/lecture/all'),
    '97b4lmwd3sb2'
  );
  assert.equal(
    extractCourseHash('https://my.newtonschool.co/course/97b4lmwd3sb2/calendar_entity/all'),
    '97b4lmwd3sb2'
  );
  assert.equal(
    extractCourseHash('https://my.newtonschool.co/course/97b4lmwd3sb2'),
    '97b4lmwd3sb2'
  );
  assert.equal(
    extractCourseHash('https://my.newtonschool.co/course/course_abc_456/details?tab=overview'),
    'course_abc_456'
  );
});

test('extractCourseHash returns null for non-course pages or unauthenticated routes', () => {
  assert.equal(extractCourseHash('https://my.newtonschool.co/login'), null);
  assert.equal(extractCourseHash('https://my.newtonschool.co/dashboard'), null);
  assert.equal(extractCourseHash('https://my.newtonschool.co/profile'), null);
  assert.equal(extractCourseHash('https://my.newtonschool.co/course/'), null);
});

test('extractCourseHash returns null for foreign domains with similar paths', () => {
  assert.equal(
    extractCourseHash('https://phishing.com/course/97b4lmwd3sb2/details'),
    null
  );
});
