import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attendanceCalculator,
  SUBJECT_ATTENDANCE_STATUS,
  formatLectureDate
} from '../src/utils/attendanceCalculator.js';

const MOCK_LEARNING_COURSES = {
  records: [
    {
      hash: 'ucz1cn38udvz',
      title: "Newton School of Technology'26 (ADYPU) - Fundamentals of Programming - Ramanujan",
      short_display_name: 'FOP - Ramanujan'
    },
    {
      hash: 'hf6o22ffx9j0',
      title: "Newton School of Technology'26 (ADYPU) - Fundamentals of Programming - Infinity",
      short_display_name: 'FOP - Infinity'
    },
    {
      hash: 'y3gn5iulypy7',
      title: "Newton School of Technology'26 (ADYPU) - Mathematics-I - Ramanujan",
      short_display_name: 'Maths 1 - Ramanujan'
    },
    {
      hash: 'qums8lds2d4c',
      title: "Newton School of Technology'26 (ADYPU) - Examination and Contests - Semester 1",
      short_display_name: 'Exam Sem 1'
    }
  ]
};

test('1. Correct subject hash filtering: isolates target subject lectures and excludes others', () => {
  const lectures = {
    records: [
      {
        hash: 'lec_fop_1',
        title: 'FOP Lecture 1',
        start_timestamp: '2026-11-20T10:00:00.000Z',
        course: { hash: 'ucz1cn38udvz', short_display_name: 'FOP - Ramanujan' },
        attended: true
      },
      {
        hash: 'lec_fop_2',
        title: 'FOP Lecture 2',
        start_timestamp: '2026-11-21T10:00:00.000Z',
        course: { hash: 'ucz1cn38udvz', short_display_name: 'FOP - Ramanujan' },
        attended: false
      },
      {
        hash: 'lec_math_1',
        title: 'Maths Lecture 1',
        start_timestamp: '2026-11-22T10:00:00.000Z',
        course: { hash: 'y3gn5iulypy7', short_display_name: 'Maths 1 - Ramanujan' },
        attended: true
      }
    ],
    count: 3,
    isComplete: true
  };

  const fopDetails = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    MOCK_LEARNING_COURSES,
    'ucz1cn38udvz',
    75
  );

  assert.equal(fopDetails.subjectHash, 'ucz1cn38udvz');
  assert.equal(fopDetails.shortDisplayName, 'FOP - Ramanujan');
  assert.equal(fopDetails.totalLectures, 2);
  assert.equal(fopDetails.attendedLectures, 1);
  assert.equal(fopDetails.missedLectures, 1);
  assert.equal(fopDetails.eligibleLectures, 2);
  assert.equal(fopDetails.attendancePercentage, 50.0);
  assert.equal(fopDetails.lectures.length, 2);
  assert.equal(fopDetails.lectures[0].hash, 'lec_fop_2'); // newest first
  assert.equal(fopDetails.lectures[1].hash, 'lec_fop_1');
});

test('2. Strict separation: never combines Infinity and Ramanujan subjects', () => {
  const lectures = {
    records: [
      {
        hash: 'lec_fop_ram',
        title: 'FOP Ramanujan Class',
        start_timestamp: '2026-11-20T10:00:00.000Z',
        course: { hash: 'ucz1cn38udvz', short_display_name: 'FOP - Ramanujan' },
        attended: true
      },
      {
        hash: 'lec_fop_inf_1',
        title: 'FOP Infinity Class 1',
        start_timestamp: '2026-11-21T10:00:00.000Z',
        course: { hash: 'hf6o22ffx9j0', short_display_name: 'FOP - Infinity' },
        attended: false
      },
      {
        hash: 'lec_fop_inf_2',
        title: 'FOP Infinity Class 2',
        start_timestamp: '2026-11-22T10:00:00.000Z',
        course: { hash: 'hf6o22ffx9j0', short_display_name: 'FOP - Infinity' },
        attended: false
      }
    ],
    count: 3,
    isComplete: true
  };

  // Analyze Ramanujan track only
  const ramDetails = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    MOCK_LEARNING_COURSES,
    'ucz1cn38udvz',
    75
  );

  assert.equal(ramDetails.subjectHash, 'ucz1cn38udvz');
  assert.equal(ramDetails.shortDisplayName, 'FOP - Ramanujan');
  assert.equal(ramDetails.totalLectures, 1);
  assert.equal(ramDetails.attendedLectures, 1);
  assert.equal(ramDetails.missedLectures, 0);
  assert.equal(ramDetails.attendancePercentage, 100.0);
  assert.equal(ramDetails.lectures.length, 1);
  assert.equal(ramDetails.lectures[0].hash, 'lec_fop_ram');

  // Analyze Infinity track only
  const infDetails = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    MOCK_LEARNING_COURSES,
    'hf6o22ffx9j0',
    75
  );

  assert.equal(infDetails.subjectHash, 'hf6o22ffx9j0');
  assert.equal(infDetails.shortDisplayName, 'FOP - Infinity');
  assert.equal(infDetails.totalLectures, 2);
  assert.equal(infDetails.attendedLectures, 0);
  assert.equal(infDetails.missedLectures, 2);
  assert.equal(infDetails.attendancePercentage, 0.0);
  assert.equal(infDetails.lectures.length, 2);
});

test('3. Accurate counts: attended, missed, waived, and unknown counts with proper categorization', () => {
  const lectures = {
    records: [
      // 2 attended
      { hash: 'l1', course: { hash: 'sub_test' }, attended: true, attendance_waived: false },
      { hash: 'l2', course: { hash: 'sub_test' }, attended: true, attendance_waived: false },
      // 1 missed
      { hash: 'l3', course: { hash: 'sub_test' }, attended: false, attendance_waived: false },
      // 2 waived (exempted)
      { hash: 'l4', course: { hash: 'sub_test' }, attended: false, attendance_waived: true },
      { hash: 'l5', course: { hash: 'sub_test' }, attended: null, attendance_waived: true },
      // 1 unknown (missing boolean attendance)
      { hash: 'l6', course: { hash: 'sub_test' }, attended: null, attendance_waived: false }
    ],
    count: 6,
    isComplete: true
  };

  const details = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    { records: [{ hash: 'sub_test', title: 'Test Subject' }] },
    'sub_test',
    75
  );

  assert.equal(details.totalLectures, 6);
  assert.equal(details.attendedLectures, 2);
  assert.equal(details.missedLectures, 1);
  assert.equal(details.exemptedLectures, 2);
  assert.equal(details.unknownLectures, 1);
  assert.equal(details.eligibleLectures, 3); // 2 attended + 1 missed
  // (2 / 3) * 100 = 66.67%
  assert.equal(details.attendancePercentage, 66.67);
  assert.equal(details.isProvisional, true, 'Must be marked provisional due to unknown attendance record');
});

test('4. Safe-to-miss and recovery calculations: On Track vs At Risk vs Below Target', () => {
  // Case A: On Track (e.g. 9 attended of 10 -> 90.00% with target 75%)
  // Safe bunk margin = floor((100*9 - 75*10)/75) = floor(150/75) = 2
  const onTrackLectures = {
    records: [
      ...Array.from({ length: 9 }, (_, i) => ({ hash: `ot_${i}`, course: { hash: 'sub_ot' }, attended: true })),
      { hash: 'ot_miss', course: { hash: 'sub_ot' }, attended: false }
    ],
    count: 10,
    isComplete: true
  };

  const onTrack = attendanceCalculator.calculateSingleSubjectAttendance(
    onTrackLectures,
    { records: [{ hash: 'sub_ot', title: 'On Track Subject' }] },
    'sub_ot',
    75
  );

  assert.equal(onTrack.attendancePercentage, 90.0);
  assert.equal(onTrack.isMeetingTarget, true);
  assert.equal(onTrack.safeBunkMargin, 2);
  assert.equal(onTrack.status, SUBJECT_ATTENDANCE_STATUS.ON_TRACK);
  assert.equal(onTrack.statusLabel, 'On Track');

  // Case B: At Risk (Attendance exactly 75.00%: 3 attended, 1 missed -> 3/4 = 75.00%)
  // Safe bunk margin = floor((300 - 300)/75) = 0.
  // Missing 1 class drops attendance to 3/5 = 60% < 75%.
  const atRiskLectures = {
    records: [
      { hash: 'ar_1', course: { hash: 'sub_ar' }, attended: true },
      { hash: 'ar_2', course: { hash: 'sub_ar' }, attended: true },
      { hash: 'ar_3', course: { hash: 'sub_ar' }, attended: true },
      { hash: 'ar_4', course: { hash: 'sub_ar' }, attended: false }
    ],
    count: 4,
    isComplete: true
  };

  const atRisk = attendanceCalculator.calculateSingleSubjectAttendance(
    atRiskLectures,
    { records: [{ hash: 'sub_ar', title: 'At Risk Subject' }] },
    'sub_ar',
    75
  );

  assert.equal(atRisk.attendancePercentage, 75.0);
  assert.equal(atRisk.isMeetingTarget, true);
  assert.equal(atRisk.safeBunkMargin, 0);
  assert.equal(atRisk.status, SUBJECT_ATTENDANCE_STATUS.AT_RISK);
  assert.equal(atRisk.statusLabel, 'At Risk');

  // Case C: Below Target (1 attended, 3 missed -> 1/4 = 25.00%)
  // Recovery: ceil((75*4 - 100*1)/(100 - 75)) = ceil((300 - 100)/25) = ceil(200/25) = 8
  const belowTargetLectures = {
    records: [
      { hash: 'bt_1', course: { hash: 'sub_bt' }, attended: true },
      { hash: 'bt_2', course: { hash: 'sub_bt' }, attended: false },
      { hash: 'bt_3', course: { hash: 'sub_bt' }, attended: false },
      { hash: 'bt_4', course: { hash: 'sub_bt' }, attended: false }
    ],
    count: 4,
    isComplete: true
  };

  const belowTarget = attendanceCalculator.calculateSingleSubjectAttendance(
    belowTargetLectures,
    { records: [{ hash: 'sub_bt', title: 'Below Target Subject' }] },
    'sub_bt',
    75
  );

  assert.equal(belowTarget.attendancePercentage, 25.0);
  assert.equal(belowTarget.isMeetingTarget, false);
  assert.equal(belowTarget.safeBunkMargin, 0);
  assert.equal(belowTarget.status, SUBJECT_ATTENDANCE_STATUS.BELOW_TARGET);
  assert.equal(belowTarget.statusLabel, 'Below Target');
  assert.equal(belowTarget.mustAttend.possible, true);
  assert.equal(belowTarget.mustAttend.requiredClasses, 8);
});

test('5. Empty subject history: subject with zero conducted records returns clean state without misleading 0%', () => {
  const lectures = { records: [], count: 0, isComplete: true };

  const details = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    MOCK_LEARNING_COURSES,
    'qums8lds2d4c', // Exam Sem 1
    75
  );

  assert.equal(details.subjectHash, 'qums8lds2d4c');
  assert.equal(details.shortDisplayName, 'Exam Sem 1');
  assert.equal(details.totalLectures, 0);
  assert.equal(details.eligibleLectures, 0);
  assert.equal(details.attendedLectures, 0);
  assert.equal(details.missedLectures, 0);
  assert.equal(details.attendancePercentage, null, 'Must be null, not misleading 0%');
  assert.equal(details.status, SUBJECT_ATTENDANCE_STATUS.NO_DATA);
  assert.equal(details.statusLabel, 'No Conducted Classes');
  assert.equal(details.lectures.length, 0);
});

test('6. All classes waived: returns null percentage rather than 0% and labels waived state', () => {
  const lectures = {
    records: [
      { hash: 'w1', course: { hash: 'sub_w' }, attendance_waived: true },
      { hash: 'w2', course: { hash: 'sub_w' }, attendance_waived: true }
    ],
    count: 2,
    isComplete: true
  };

  const details = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    { records: [{ hash: 'sub_w', title: 'Waived Subject' }] },
    'sub_w',
    75
  );

  assert.equal(details.totalLectures, 2);
  assert.equal(details.exemptedLectures, 2);
  assert.equal(details.eligibleLectures, 0);
  assert.equal(details.attendancePercentage, null);
  assert.equal(details.status, SUBJECT_ATTENDANCE_STATUS.NO_DATA);
  assert.equal(details.statusLabel, 'All Classes Waived');
});

test('7. Chronological sorting: newest lectures are placed first', () => {
  const lectures = {
    records: [
      {
        hash: 'lec_old',
        title: 'Old Lecture',
        start_timestamp: '2026-10-01T10:00:00.000Z',
        course: { hash: 'sub_sort' },
        attended: true
      },
      {
        hash: 'lec_newest',
        title: 'Newest Lecture',
        start_timestamp: '2026-11-25T10:00:00.000Z',
        course: { hash: 'sub_sort' },
        attended: true
      },
      {
        hash: 'lec_mid',
        title: 'Middle Lecture',
        start_timestamp: '2026-11-05T10:00:00.000Z',
        course: { hash: 'sub_sort' },
        attended: false
      }
    ],
    count: 3,
    isComplete: true
  };

  const details = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    { records: [{ hash: 'sub_sort', title: 'Sorting Subject' }] },
    'sub_sort',
    75
  );

  assert.equal(details.lectures[0].hash, 'lec_newest');
  assert.equal(details.lectures[1].hash, 'lec_mid');
  assert.equal(details.lectures[2].hash, 'lec_old');
});

test('8. Missing lecture dates or titles: handled gracefully without throwing or inventing fake data', () => {
  const lectures = {
    records: [
      {
        hash: 'lec_no_title_no_date',
        title: null,
        start_timestamp: null,
        end_timestamp: null,
        course: { hash: 'sub_missing' },
        attended: true
      },
      {
        hash: 'lec_with_end_timestamp_only',
        title: 'Has Title Only End Date',
        start_timestamp: null,
        end_timestamp: '2026-11-24T12:00:00.000Z',
        course: { hash: 'sub_missing' },
        attended: false
      }
    ],
    count: 2,
    isComplete: true
  };

  const details = attendanceCalculator.calculateSingleSubjectAttendance(
    lectures,
    { records: [{ hash: 'sub_missing', title: 'Missing Fields Subject' }] },
    'sub_missing',
    75
  );

  assert.equal(details.lectures.length, 2);
  const noDateLec = details.lectures.find((l) => l.hash === 'lec_no_title_no_date');
  assert.ok(noDateLec);
  assert.equal(noDateLec.title, null);
  assert.equal(noDateLec.date, null);
  assert.equal(formatLectureDate(noDateLec.date), 'Date unavailable');

  const endDateLec = details.lectures.find((l) => l.hash === 'lec_with_end_timestamp_only');
  assert.ok(endDateLec);
  assert.equal(endDateLec.title, 'Has Title Only End Date');
  assert.equal(endDateLec.date, '2026-11-24T12:00:00.000Z');
  assert.equal(formatLectureDate(endDateLec.date), 'Nov 24, 2026');
});

test('9. formatLectureDate utility handles invalid strings, null, and valid ISO formats safely', () => {
  assert.equal(formatLectureDate(null), 'Date unavailable');
  assert.equal(formatLectureDate(undefined), 'Date unavailable');
  assert.equal(formatLectureDate(''), 'Date unavailable');
  assert.equal(formatLectureDate('not-a-valid-date'), 'Date unavailable');
  assert.equal(formatLectureDate('2026-05-15T09:30:00.000Z'), 'May 15, 2026');
});
