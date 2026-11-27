import test from 'node:test';
import assert from 'node:assert/strict';
import { storageService, STORAGE_KEYS } from '../src/services/storageService.js';
import { isValidCourseHash, isNewtonPortalUrl } from '../src/utils/courseDetector.js';

// Setup Mock Chrome Storage Environment
function createMockChromeStorage() {
  const store = {};
  return {
    storage: {
      local: {
        get: (keys, callback) => {
          const result = {};
          for (const key of keys) {
            if (store[key] !== undefined) {
              result[key] = store[key];
            }
          }
          callback(result);
        },
        set: (items, callback) => {
          Object.assign(store, items);
          if (callback) callback();
        },
        clear: () => {
          for (const key of Object.keys(store)) delete store[key];
        }
      }
    },
    runtime: {
      lastError: null
    }
  };
}

test('Storage Service handles get and set course context', async () => {
  globalThis.chrome = createMockChromeStorage();

  // Initially empty
  const initial = await storageService.getCourseContext();
  assert.equal(initial.courseHash, null);

  // Set course context
  const testHash = '97b4lmwd3sb2';
  const testUrl = 'https://my.newtonschool.co/course/97b4lmwd3sb2/details';
  const testTimestamp = '2026-11-23T12:00:00.000Z';

  await storageService.setCourseContext(testHash, testUrl, testTimestamp);

  const updated = await storageService.getCourseContext();
  assert.equal(updated.courseHash, testHash);
  assert.equal(updated.lastDetectedUrl, testUrl);
  assert.equal(updated.courseHashUpdatedAt, testTimestamp);
});

test('Course transition updates storage correctly', async () => {
  globalThis.chrome = createMockChromeStorage();

  // First course
  await storageService.setCourseContext('course_first_111', 'https://my.newtonschool.co/course/course_first_111');
  let context = await storageService.getCourseContext();
  assert.equal(context.courseHash, 'course_first_111');

  // Navigate to second course
  await storageService.setCourseContext('course_second_222', 'https://my.newtonschool.co/course/course_second_222');
  context = await storageService.getCourseContext();
  assert.equal(context.courseHash, 'course_second_222');
});
