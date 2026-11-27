import test from 'node:test';
import assert from 'node:assert/strict';
import { matchApprovedEndpoint, ENDPOINT_TYPES } from '../src/utils/endpointMatcher.js';

test('matchApprovedEndpoint correctly matches all 4 approved endpoints', () => {
  const hash = '97b4lmwd3sb2';

  // 1. self_performance
  const res1 = matchApprovedEndpoint(`https://my.newtonschool.co/api/v2/course/h/${hash}/self_performance/`);
  assert.ok(res1);
  assert.equal(res1.endpointType, ENDPOINT_TYPES.SELF_PERFORMANCE);
  assert.equal(res1.courseHash, hash);

  // 2. lecture/all (with query params)
  const res2 = matchApprovedEndpoint(`https://my.newtonschool.co/api/v2/course/h/${hash}/lecture/all/?limit=4`);
  assert.ok(res2);
  assert.equal(res2.endpointType, ENDPOINT_TYPES.LECTURE_ALL);
  assert.equal(res2.courseHash, hash);

  // 3. calendar_entity/all (with pagination=false)
  const res3 = matchApprovedEndpoint(
    `https://my.newtonschool.co/api/v2/course/h/${hash}/calendar_entity/all/?pagination=false&number_of_days=7`
  );
  assert.ok(res3);
  assert.equal(res3.endpointType, ENDPOINT_TYPES.CALENDAR_ENTITY_ALL);
  assert.equal(res3.courseHash, hash);

  // 4. learning_course/all
  const res4 = matchApprovedEndpoint(
    `https://my.newtonschool.co/api/v2/course/h/${hash}/learning_course/all/?pagination=false`
  );
  assert.ok(res4);
  assert.equal(res4.endpointType, ENDPOINT_TYPES.LEARNING_COURSE_ALL);
  assert.equal(res4.courseHash, hash);
});

test('matchApprovedEndpoint handles relative URL paths', () => {
  const res = matchApprovedEndpoint('/api/v2/course/h/course_abc/lecture/all/');
  assert.ok(res);
  assert.equal(res.endpointType, ENDPOINT_TYPES.LECTURE_ALL);
  assert.equal(res.courseHash, 'course_abc');
});

test('matchApprovedEndpoint rejects non-approved endpoints and foreign domains', () => {
  // Other Newton APIs
  assert.equal(matchApprovedEndpoint('https://my.newtonschool.co/api/v1/user/me/'), null);
  assert.equal(matchApprovedEndpoint('https://my.newtonschool.co/api/v1/notification/all/'), null);
  assert.equal(matchApprovedEndpoint('https://my.newtonschool.co/api/v2/course/all/applied/'), null);
  assert.equal(matchApprovedEndpoint('https://openpanel-api.newtonschool.co/track'), null);

  // Foreign domains attempting to match path
  assert.equal(
    matchApprovedEndpoint('https://attacker.com/api/v2/course/h/97b4lmwd3sb2/self_performance/'),
    null
  );

  // Invalid formats
  assert.equal(matchApprovedEndpoint(''), null);
  assert.equal(matchApprovedEndpoint(null), null);
});
