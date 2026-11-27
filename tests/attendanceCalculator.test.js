import test from 'node:test';
import assert from 'node:assert/strict';
import {
  attendanceCalculator,
  COMPLETENESS_STATUS,
  DATA_SOURCE
} from '../src/utils/attendanceCalculator.js';

test('calculateSafeBunkMargin applies canonical formula floor((100A - PT)/P)', () => {
  // 80/100 at 75% target -> floor((8000 - 7500)/75) = 6
  assert.equal(attendanceCalculator.calculateSafeBunkMargin(80, 100, 75), 6);

  // 75/100 at 75% target -> floor(0/75) = 0
  assert.equal(attendanceCalculator.calculateSafeBunkMargin(75, 100, 75), 0);

  // 133/163 at 75% target -> floor((13300 - 12225)/75) = floor(1075/75) = 14
  assert.equal(attendanceCalculator.calculateSafeBunkMargin(133, 163, 75), 14);

  // When attendance is below target, safe bunks is 0
  assert.equal(attendanceCalculator.calculateSafeBunkMargin(100, 163, 75), 0);
  assert.equal(attendanceCalculator.calculateSafeBunkMargin(74, 100, 75), 0);
});

test('calculateMustAttendClasses applies canonical formula and returns JSON-safe representation', () => {
  // 100/163 at 75% target -> ceil((12225 - 10000)/25) = ceil(2225/25) = 89
  const res1 = attendanceCalculator.calculateMustAttendClasses(100, 163, 75);
  assert.equal(res1.possible, true);
  assert.equal(res1.requiredClasses, 89);
  assert.equal(res1.explanation, null);

  // 133/163 at 85% target -> ceil((85*163 - 13300)/(100 - 85)) = ceil((13855 - 13300)/15) = ceil(555/15) = 37
  const res2 = attendanceCalculator.calculateMustAttendClasses(133, 163, 85);
  assert.equal(res2.possible, true);
  assert.equal(res2.requiredClasses, 37);

  // Already meeting or exceeding target -> 0 required
  const res3 = attendanceCalculator.calculateMustAttendClasses(75, 100, 75);
  assert.equal(res3.possible, true);
  assert.equal(res3.requiredClasses, 0);

  const res4 = attendanceCalculator.calculateMustAttendClasses(133, 163, 75);
  assert.equal(res4.possible, true);
  assert.equal(res4.requiredClasses, 0);
});

test('Target of 100% returns explicit JSON-safe impossible representation', () => {
  // 9 out of 10 attended at 100% target: mathematically impossible
  const impossibleRes = attendanceCalculator.calculateMustAttendClasses(9, 10, 100);
  assert.equal(impossibleRes.possible, false);
  assert.equal(impossibleRes.requiredClasses, null);
  assert.ok(impossibleRes.explanation.includes('mathematically impossible'));

  // 10 out of 10 at 100% target: already at 100%
  const possibleRes = attendanceCalculator.calculateMustAttendClasses(10, 10, 100);
  assert.equal(possibleRes.possible, true);
  assert.equal(possibleRes.requiredClasses, 0);
});

test('Does not silently clamp invalid data and returns INVALID_DATA', () => {
  // Attended > Total
  const overflow = attendanceCalculator.calculateOverallAttendance({
    total_lectures: 50,
    total_lectures_attended: 55
  });
  assert.equal(overflow.completenessStatus, COMPLETENESS_STATUS.INVALID_DATA);
  assert.equal(overflow.isAuthoritative, false);
  assert.ok(overflow.message.includes('cannot exceed total'));
  assert.equal(overflow.attendancePercentage, null);
  assert.equal(overflow.safeBunkMargin, null);
  assert.equal(overflow.mustAttend.possible, false);

  // Negative attended
  const negativeAttended = attendanceCalculator.calculateOverallAttendance({
    total_lectures: 50,
    total_lectures_attended: -5
  });
  assert.equal(negativeAttended.completenessStatus, COMPLETENESS_STATUS.INVALID_DATA);
  assert.ok(negativeAttended.message.includes('negative'));

  // Negative total
  const negativeTotal = attendanceCalculator.calculateOverallAttendance({
    total_lectures: -20,
    total_lectures_attended: 10
  });
  assert.equal(negativeTotal.completenessStatus, COMPLETENESS_STATUS.INVALID_DATA);

  // Pure function invalid handling
  assert.equal(attendanceCalculator.calculateSafeBunkMargin(60, 50, 75), null);
  assert.equal(attendanceCalculator.calculateSafeBunkMargin(-5, 50, 75), null);
  const invalidMustAttend = attendanceCalculator.calculateMustAttendClasses(60, 50, 75);
  assert.equal(invalidMustAttend.possible, false);
  assert.equal(invalidMustAttend.requiredClasses, null);
});

test('Dynamically recalculates safe bunks and must-attend as target changes', () => {
  const selfPerf = {
    total_lectures: 163,
    total_lectures_attended: 133,
    updatedAt: '2026-11-24T09:08:26.000Z'
  };

  // Target 75%: Current 81.6% >= 75% -> 14 safe bunks, 0 must-attend
  const target75 = attendanceCalculator.calculateOverallAttendance(selfPerf, 75);
  assert.equal(target75.isMeetingTarget, true);
  assert.equal(target75.safeBunkMargin, 14);
  assert.equal(target75.mustAttend.possible, true);
  assert.equal(target75.mustAttend.requiredClasses, 0);

  // Target 80%: Current 81.6% >= 80% -> floor((13300 - 80*163)/80) = floor(260/80) = 3 safe bunks, 0 must-attend
  const target80 = attendanceCalculator.calculateOverallAttendance(selfPerf, 80);
  assert.equal(target80.isMeetingTarget, true);
  assert.equal(target80.safeBunkMargin, 3);
  assert.equal(target80.mustAttend.possible, true);
  assert.equal(target80.mustAttend.requiredClasses, 0);

  // Target 85%: Current 81.6% < 85% -> 0 safe bunks, ceil((85*163 - 13300)/15) = 37 must-attend
  const target85 = attendanceCalculator.calculateOverallAttendance(selfPerf, 85);
  assert.equal(target85.isMeetingTarget, false);
  assert.equal(target85.safeBunkMargin, 0);
  assert.equal(target85.mustAttend.possible, true);
  assert.equal(target85.mustAttend.requiredClasses, 37);

  // Target 90%: Current 81.6% < 90% -> 0 safe bunks, ceil((90*163 - 13300)/10) = 137 must-attend
  const target90 = attendanceCalculator.calculateOverallAttendance(selfPerf, 90);
  assert.equal(target90.isMeetingTarget, false);
  assert.equal(target90.safeBunkMargin, 0);
  assert.equal(target90.mustAttend.possible, true);
  assert.equal(target90.mustAttend.requiredClasses, 137);
});

test('calculateOverallAttendance produces authoritative metrics with reliability metadata', () => {
  const selfPerf = {
    total_lectures: 163,
    total_lectures_attended: 133,
    updatedAt: '2026-11-24T09:08:26.000Z'
  };

  const result = attendanceCalculator.calculateOverallAttendance(selfPerf, 75);

  assert.equal(result.source, DATA_SOURCE.SELF_PERFORMANCE);
  assert.equal(result.isAuthoritative, true);
  assert.equal(result.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  assert.equal(result.lastUpdatedAt, '2026-11-24T09:08:26.000Z');
  assert.equal(result.totalLectures, 163);
  assert.equal(result.attendedLectures, 133);
  assert.equal(result.missedLectures, 30);
  assert.equal(result.attendancePercentage, 81.6);
  assert.equal(result.isMeetingTarget, true);
  assert.equal(result.safeBunkMargin, 14);
  assert.equal(result.mustAttend.requiredClasses, 0);
});

test('calculateSubjectWiseAttendance strictly protects against partial pagination datasets', () => {
  const partialLectures = {
    records: [
      { hash: 'l1', course: { hash: 's1', title: 'DSA' }, attended: true },
      { hash: 'l2', course: { hash: 's1', title: 'DSA' }, attended: true },
      { hash: 'l3', course: { hash: 's2', title: 'WebDev' }, attended: false },
      { hash: 'l4', course: { hash: 's2', title: 'WebDev' }, attended: true }
    ],
    count: 177,
    isComplete: false,
    updatedAt: '2026-11-24T09:08:26.000Z'
  };

  const learningCourses = {
    records: [
      { hash: 's1', title: 'Data Structures', short_display_name: 'DSA' },
      { hash: 's2', title: 'Web Development', short_display_name: 'Web' }
    ]
  };

  const result = attendanceCalculator.calculateSubjectWiseAttendance(
    partialLectures,
    learningCourses,
    75
  );

  assert.equal(result.source, DATA_SOURCE.LECTURE_ALL);
  assert.equal(result.isAuthoritative, false);
  assert.equal(result.completenessStatus, COMPLETENESS_STATUS.PARTIAL_DATA);
  assert.equal(result.totalRecordsLoaded, 4);
  assert.equal(result.totalRecordsExpected, 177);
  assert.equal(result.subjects.length, 0);
  assert.ok(result.message.includes('Incomplete lecture records'));
});

test('calculateSubjectWiseAttendance correctly calculates attended, missed, and exempted without conflating waived', () => {
  const completeLectures = {
    records: [
      { hash: 'l1', course: { hash: 'sub_math', short_display_name: 'Math' }, attended: true, attendance_waived: false },
      { hash: 'l2', course: { hash: 'sub_math', short_display_name: 'Math' }, attended: true, attendance_waived: false },
      { hash: 'l3', course: { hash: 'sub_math', short_display_name: 'Math' }, attended: true, attendance_waived: false },
      { hash: 'l4', course: { hash: 'sub_math', short_display_name: 'Math' }, attended: false, attendance_waived: false },
      { hash: 'l5', course: { hash: 'sub_math', short_display_name: 'Math' }, attended: false, attendance_waived: true } // Waived/exempted
    ],
    count: 5,
    isComplete: true,
    updatedAt: '2026-11-24T09:40:00.000Z'
  };

  const learningCourses = {
    records: [
      { hash: 'sub_math', title: 'Mathematics', short_display_name: 'Math' }
    ]
  };

  const result = attendanceCalculator.calculateSubjectWiseAttendance(
    completeLectures,
    learningCourses,
    75
  );

  assert.equal(result.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  assert.equal(result.isAuthoritative, true);
  assert.equal(result.subjects.length, 1);

  const sub = result.subjects[0];
  assert.equal(sub.totalLectures, 5);
  assert.equal(sub.attendedLectures, 3);
  assert.equal(sub.missedLectures, 1);
  assert.equal(sub.exemptedLectures, 1);
  assert.equal(sub.unknownLectures, 0);
  assert.equal(sub.eligibleLectures, 4);
  // 3 attended out of 4 eligible = 75.00%
  assert.equal(sub.attendancePercentage, 75);
  assert.equal(sub.isMeetingTarget, true);
  assert.equal(sub.safeBunkMargin, 0);
  assert.equal(sub.isProvisional, false);
});

test('calculateSubjectWiseAttendance flags provisional status when records have missing/unknown attendance', () => {
  const lecturesWithUnknown = {
    records: [
      { hash: 'l1', course: { hash: 'sub_fop', short_display_name: 'FOP' }, attended: true, attendance_waived: false },
      { hash: 'l2', course: { hash: 'sub_fop', short_display_name: 'FOP' }, attended: true, attendance_waived: false },
      { hash: 'l3', course: { hash: 'sub_fop', short_display_name: 'FOP' }, attended: false, attendance_waived: false },
      { hash: 'l4', course: { hash: 'sub_fop', short_display_name: 'FOP' }, attended: null, attendance_waived: null } // Unknown/missing
    ],
    count: 4,
    isComplete: true,
    updatedAt: '2026-11-24T09:40:00.000Z'
  };

  const learningCourses = {
    records: [
      { hash: 'sub_fop', title: 'Fundamentals of Programming', short_display_name: 'FOP' }
    ]
  };

  const result = attendanceCalculator.calculateSubjectWiseAttendance(
    lecturesWithUnknown,
    learningCourses,
    75
  );

  assert.equal(result.completenessStatus, COMPLETENESS_STATUS.PARTIAL_DATA);
  assert.equal(result.isAuthoritative, false);
  assert.ok(result.message.includes('provisional'));
  assert.equal(result.subjects.length, 1);

  const sub = result.subjects[0];
  assert.equal(sub.totalLectures, 4);
  assert.equal(sub.attendedLectures, 2);
  assert.equal(sub.missedLectures, 1);
  assert.equal(sub.unknownLectures, 1);
  assert.equal(sub.eligibleLectures, 3);
  // (2 / 3) * 100 = 66.67%
  assert.equal(sub.attendancePercentage, 66.67);
  assert.equal(sub.isProvisional, true);
});

test('calculateSubjectWiseAttendance correctly maps and isolates all 14 subjects including Infinity and Ramanujan tracks', () => {
  const all14Subjects = [
    { hash: 'drqp0vep2c8f', title: '1st Year Mini CP Camp', short_display_name: 'CP Camp' },
    { hash: 'v52cw1pteq0j', title: 'Professional Communication Infinity', short_display_name: 'Comms Infinity' },
    { hash: 'dxxwfchvyebi', title: 'Professional Communication Ramanujan', short_display_name: 'Comms Ramanujan' },
    { hash: 'rmxidhx9g70w', title: 'Competitive Programming', short_display_name: 'Competitive Prog' },
    { hash: 'qums8lds2d4c', title: 'Examination and Contests - Semester 1', short_display_name: 'Exam Sem 1' },
    { hash: 'hf6o22ffx9j0', title: 'Fundamentals of Programming - Infinity', short_display_name: 'FOP - Infinity' },
    { hash: 'ucz1cn38udvz', title: 'Fundamentals of Programming - Ramanujan', short_display_name: 'FOP - Ramanujan' },
    { hash: 'tmzc1yxupwo3', title: 'Learning How to Learn - Batch 1', short_display_name: 'LHL - Batch 1' },
    { hash: 'tp9cs9tba30d', title: 'Learning How to Learn - Ramanujan', short_display_name: 'LHL - Ramanujan' },
    { hash: 'u4oaaaabdwmh', title: 'Mathematics-I - Infinity', short_display_name: 'Maths 1 - Infinity' },
    { hash: 'y3gn5iulypy7', title: 'Mathematics-I - Ramanujan', short_display_name: 'Maths 1 - Ramanujan' },
    { hash: 'jxqc4f3iloq6', title: 'Fundamentals of Physics - Ramanujan', short_display_name: 'Physics - Ramanujan' },
    { hash: 'tt9w3ca0sbgg', title: 'System and AI Essentials - Infinity', short_display_name: 'SnAI - Infinity' },
    { hash: 'juy9ucqbgl0b', title: 'System and AI Essentials - Ramanujan', short_display_name: 'SnAI - Ramanujan' }
  ];

  // Create 1 lecture per subject: Infinity subjects attended, Ramanujan subjects missed
  const lectureRecords = all14Subjects.map((sub, idx) => ({
    hash: `lec_${idx}`,
    title: `Lecture for ${sub.short_display_name}`,
    course: { hash: sub.hash, short_display_name: sub.short_display_name },
    attended: idx % 2 === 0, // Even index attended, odd index missed
    attendance_waived: false
  }));

  const result = attendanceCalculator.calculateSubjectWiseAttendance(
    {
      records: lectureRecords,
      count: 14,
      isComplete: true,
      updatedAt: '2026-11-24T09:40:00.000Z'
    },
    { records: all14Subjects },
    75
  );

  assert.equal(result.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  assert.equal(result.subjects.length, 14);

  // Verify FOP Infinity vs Ramanujan are distinct
  const fopInfinity = result.subjects.find((s) => s.subjectHash === 'hf6o22ffx9j0');
  const fopRamanujan = result.subjects.find((s) => s.subjectHash === 'ucz1cn38udvz');
  assert.ok(fopInfinity);
  assert.ok(fopRamanujan);
  assert.notEqual(fopInfinity.subjectHash, fopRamanujan.subjectHash);

  // Verify Maths 1 Infinity vs Ramanujan are distinct
  const mathsInfinity = result.subjects.find((s) => s.subjectHash === 'u4oaaaabdwmh');
  const mathsRamanujan = result.subjects.find((s) => s.subjectHash === 'y3gn5iulypy7');
  assert.ok(mathsInfinity);
  assert.ok(mathsRamanujan);
  assert.notEqual(mathsInfinity.subjectHash, mathsRamanujan.subjectHash);
});

test('Waived lecture with null or missing attended is classified as EXEMPTED only, not UNKNOWN', () => {
  const lectures = {
    records: [
      {
        hash: 'lec_w1',
        course: { hash: 'sub_cp', short_display_name: 'CP' },
        attendance_waived: true,
        attended: null // missing or null attended
      },
      {
        hash: 'lec_w2',
        course: { hash: 'sub_cp', short_display_name: 'CP' },
        attendance_waived: true
        // attended undefined
      },
      {
        hash: 'lec_w3',
        course: { hash: 'sub_cp', short_display_name: 'CP' },
        attendance_waived: false,
        attended: true
      }
    ],
    count: 3,
    isComplete: true,
    updatedAt: '2026-11-24T09:40:00.000Z'
  };

  const learningCourses = {
    records: [{ hash: 'sub_cp', title: 'Competitive Programming', short_display_name: 'CP' }]
  };

  const result = attendanceCalculator.calculateSubjectWiseAttendance(lectures, learningCourses, 75);

  assert.equal(result.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  assert.equal(result.isAuthoritative, true);

  const sub = result.subjects[0];
  assert.equal(sub.exemptedLectures, 2);
  assert.equal(sub.unknownLectures, 0); // Must be 0, not classified as unknown!
  assert.equal(sub.attendedLectures, 1);
  assert.equal(sub.missedLectures, 0);
  assert.equal(sub.eligibleLectures, 1);
  assert.equal(sub.attendancePercentage, 100);
});

test('Subject with zero eligible lectures displays N/A (null) rather than misleading 0%', () => {
  const allWaivedLectures = {
    records: [
      {
        hash: 'lec_ex1',
        course: { hash: 'sub_exam', short_display_name: 'Exam' },
        attendance_waived: true,
        attended: false
      },
      {
        hash: 'lec_ex2',
        course: { hash: 'sub_exam', short_display_name: 'Exam' },
        attendance_waived: true,
        attended: null
      }
    ],
    count: 2,
    isComplete: true,
    updatedAt: '2026-11-24T09:40:00.000Z'
  };

  const learningCourses = {
    records: [{ hash: 'sub_exam', title: 'Exam Sem 1', short_display_name: 'Exam' }]
  };

  const result = attendanceCalculator.calculateSubjectWiseAttendance(allWaivedLectures, learningCourses, 75);

  assert.equal(result.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  const sub = result.subjects[0];
  assert.equal(sub.totalLectures, 2);
  assert.equal(sub.exemptedLectures, 2);
  assert.equal(sub.eligibleLectures, 0);
  assert.equal(sub.attendancePercentage, null); // Explicitly null for N/A display
  assert.equal(sub.isMeetingTarget, true);
});

test('Global status becomes COMPLETE only when every relevant record has verified attendance', () => {
  const mixedRecords = {
    records: [
      {
        hash: 'lec_s1_1',
        course: { hash: 's1', short_display_name: 'S1' },
        attended: true,
        attendance_waived: false
      },
      {
        hash: 'lec_s2_1',
        course: { hash: 's2', short_display_name: 'S2' },
        attended: null, // Unverified
        attendance_waived: false
      }
    ],
    count: 2,
    isComplete: true,
    updatedAt: '2026-11-24T09:40:00.000Z'
  };

  const subjects = {
    records: [
      { hash: 's1', title: 'Subject 1', short_display_name: 'S1' },
      { hash: 's2', title: 'Subject 2', short_display_name: 'S2' }
    ]
  };

  // 1. With unverified record: status must be PARTIAL_DATA
  const provisionalResult = attendanceCalculator.calculateSubjectWiseAttendance(mixedRecords, subjects, 75);
  assert.equal(provisionalResult.completenessStatus, COMPLETENESS_STATUS.PARTIAL_DATA);
  assert.equal(provisionalResult.isAuthoritative, false);

  // 2. Refresh the unverified record with verified attendance
  mixedRecords.records[1].attended = false;
  const completeResult = attendanceCalculator.calculateSubjectWiseAttendance(mixedRecords, subjects, 75);
  assert.equal(completeResult.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  assert.equal(completeResult.isAuthoritative, true);
});
