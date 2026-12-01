import test from 'node:test';
import assert from 'node:assert/strict';
import { storageService } from '../src/services/storageService.js';
import { validator } from '../src/utils/validator.js';
import { ENDPOINT_TYPES } from '../src/utils/endpointMatcher.js';

// Mock storage
function createMockChromeStorage() {
  const store = {};
  return {
    storage: {
      local: {
        get: (keys, callback) => {
          const result = {};
          for (const key of keys) {
            if (store[key] !== undefined) result[key] = store[key];
          }
          callback(result);
        },
        set: (items, callback) => {
          Object.assign(store, items);
          if (callback) callback();
        }
      }
    },
    runtime: { lastError: null }
  };
}

test('Incremental lecture deduplication and completion tracking', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseHash = '97b4lmwd3sb2';

  // Batch 1: Initial 4 lectures (out of 6 total available)
  const batch1 = {
    count: 6,
    next: 'https://my.newtonschool.co/api/v2/course/h/97b4lmwd3sb2/lecture/all/?offset=4',
    previous: null,
    results: [
      { hash: 'lec_1', title: 'Lecture 1', start_timestamp: 100, is_attended: true },
      { hash: 'lec_2', title: 'Lecture 2', start_timestamp: 200, is_attended: true },
      { hash: 'lec_3', title: 'Lecture 3', start_timestamp: 300, is_attended: false },
      { hash: 'lec_4', title: 'Lecture 4', start_timestamp: 400, is_attended: true }
    ]
  };

  assert.equal(validator.validateLectureAll(batch1).isValid, true);
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, batch1);

  let data = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(data.lectures.records.length, 4);
  assert.equal(data.lectures.count, 6);
  assert.equal(data.lectures.isComplete, false); // Partial

  // Batch 2: Overlapping duplicate request containing lec_3 and lec_4
  const duplicateBatch = {
    count: 6,
    results: [
      { hash: 'lec_3', title: 'Lecture 3', start_timestamp: 300, is_attended: false },
      { hash: 'lec_4', title: 'Lecture 4', start_timestamp: 400, is_attended: true }
    ]
  };

  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, duplicateBatch);
  data = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(data.lectures.records.length, 4); // Still 4, no duplicates added!

  // Batch 3: Remaining lectures (lec_5, lec_6)
  const batch3 = {
    count: 6,
    next: null,
    previous: 'https://...',
    results: [
      { hash: 'lec_5', title: 'Lecture 5', start_timestamp: 500, is_attended: true },
      { hash: 'lec_6', title: 'Lecture 6', start_timestamp: 600, is_attended: true }
    ]
  };

  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, batch3);
  data = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(data.lectures.records.length, 6); // All 6 loaded
  assert.equal(data.lectures.isComplete, true); // Now complete!
});

test('Stores all 4 endpoints independently for the same course', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseHash = 'test_course_hash';

  // 1. Self performance
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.SELF_PERFORMANCE, {
    total_lectures: 20,
    total_lectures_attended: 18
  });

  // 2. Calendar
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.CALENDAR_ENTITY_ALL, [
    { hash: 'cal_1', title: 'Class 1', start_timestamp: 1000, end_timestamp: 2000, type: 'lecture' }
  ]);

  // 3. Learning courses
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LEARNING_COURSE_ALL, [
    { hash: 'sub_1', title: 'Data Structures', short_display_name: 'DSA' }
  ]);

  const courseData = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(courseData.diagnostics.selfPerformanceCaptured, true);
  assert.equal(courseData.diagnostics.calendarCaptured, true);
  assert.equal(courseData.diagnostics.learningCourseCaptured, true);
  assert.equal(courseData.selfPerformance.total_lectures_attended, 18);
  assert.equal(courseData.calendar.records.length, 1);
  assert.equal(courseData.learningCourse.records.length, 1);
});

test('Incremental merging replaces stale unconfirmed records with refreshed records preserving exact fields', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseHash = 'test_refresh_course';

  // 1. Initial state: Stale records with missing/null attendance booleans (simulating existing 177 records)
  const staleBatch = {
    count: 2,
    results: [
      {
        hash: 'lec_101',
        title: 'Python Functions',
        start_timestamp: '2026-11-20T10:00:00Z',
        course: { hash: 'sub_fop', short_display_name: 'FOP' }
        // attended and attendance_waived are missing
      },
      {
        hash: 'lec_102',
        title: 'Maths Vectors',
        start_timestamp: '2026-11-20T12:00:00Z',
        course: { hash: 'sub_math', short_display_name: 'Maths' }
      }
    ]
  };

  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, staleBatch);
  let data = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(data.lectures.records.length, 2);

  // Missing values must be stored as null, NEVER defaulted to false
  const staleLec1 = data.lectures.records.find((r) => r.hash === 'lec_101');
  assert.equal(staleLec1.attended, null);
  assert.equal(staleLec1.attendance_waived, null);
  assert.equal(staleLec1.watched, null);
  assert.equal(staleLec1.course.hash, 'sub_fop');
  assert.equal(staleLec1.course.short_display_name, 'FOP');

  // 2. Refreshed batch arrives from Newton when user revisits lectures
  const refreshedBatch = {
    count: 2,
    results: [
      {
        hash: 'lec_101',
        title: 'Python Functions',
        start_timestamp: '2026-11-20T10:00:00Z',
        attended: true,
        attendance_waived: false,
        watched: true,
        course: { hash: 'sub_fop', short_display_name: 'FOP' }
      },
      {
        hash: 'lec_102',
        title: 'Maths Vectors',
        start_timestamp: '2026-11-20T12:00:00Z',
        attended: false,
        attendance_waived: true, // Waived
        watched: false,
        course: { hash: 'sub_math', short_display_name: 'Maths' }
      }
    ]
  };

  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, refreshedBatch);
  data = await storageService.getCourseAttendanceData(courseHash);

  // The records are merged and replaced by hash without duplicating
  assert.equal(data.lectures.records.length, 2);

  const refreshedLec1 = data.lectures.records.find((r) => r.hash === 'lec_101');
  assert.equal(refreshedLec1.attended, true);
  assert.equal(refreshedLec1.attendance_waived, false);
  assert.equal(refreshedLec1.watched, true);

  const refreshedLec2 = data.lectures.records.find((r) => r.hash === 'lec_102');
  assert.equal(refreshedLec2.attended, false);
  assert.equal(refreshedLec2.attendance_waived, true);
  assert.equal(refreshedLec2.watched, false);
});

test('Concurrent saveCapturedEndpoint and saveCollectionMetadata calls are serialized without dropping records', async () => {
  const store = {};
  globalThis.chrome = {
    storage: {
      local: {
        get: (keys, callback) => {
          setTimeout(() => {
            const result = {};
            for (const key of keys) {
              if (store[key] !== undefined) result[key] = structuredClone(store[key]);
            }
            callback(result);
          }, 5);
        },
        set: (items, callback) => {
          setTimeout(() => {
            for (const [k, v] of Object.entries(items)) {
              store[k] = structuredClone(v);
            }
            if (callback) callback();
          }, 5);
        }
      }
    },
    runtime: { lastError: null }
  };

  const courseHash = 'concurrent_97b4';

  await Promise.all([
    storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.SELF_PERFORMANCE, {
      total_lectures: 180,
      total_lectures_attended: 160
    }),
    storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, {
      count: 4,
      next: 'https://my.newtonschool.co/api/v2/course/h/concurrent_97b4/lecture/all/?offset=2',
      results: [
        { hash: 'c1', attended: true, attendance_waived: false },
        { hash: 'c2', attended: false, attendance_waived: false }
      ]
    }),
    storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LEARNING_COURSE_ALL, [
      { hash: 'sub_1', title: 'DSA', short_display_name: 'DSA' }
    ]),
    storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, {
      count: 4,
      next: null,
      results: [
        { hash: 'c3', attended: true, attendance_waived: false },
        { hash: 'c4', attended: true, attendance_waived: false }
      ]
    }),
    storageService.saveCollectionMetadata(courseHash, { status: 'running' })
  ]);

  const finalData = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(finalData.selfPerformance.total_lectures, 180);
  assert.equal(finalData.lectures.records.length, 4);
  assert.equal(finalData.lectures.isComplete, true);
  assert.equal(finalData.learningCourse.count, 1);
  assert.equal(finalData.collectionMetadata.status, 'running');
});
