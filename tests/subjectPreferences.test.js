import test from 'node:test';
import assert from 'node:assert/strict';
import {
  storageService,
  getSubjectPreferencesKey
} from '../src/services/storageService.js';
import {
  attendanceCalculator,
  COMPLETENESS_STATUS,
  DATA_SOURCE
} from '../src/utils/attendanceCalculator.js';

function createMockChromeStorage() {
  const store = {};
  return {
    storage: {
      local: {
        get: (keys, callback) => {
          const result = {};
          const keyList = Array.isArray(keys) ? keys : [keys];
          for (const key of keyList) {
            if (store[key] !== undefined) {
              result[key] = JSON.parse(JSON.stringify(store[key]));
            }
          }
          callback(result);
        },
        set: (items, callback) => {
          for (const [k, v] of Object.entries(items)) {
            store[k] = JSON.parse(JSON.stringify(v));
          }
          if (callback) callback();
        },
        remove: (keys, callback) => {
          const keyList = Array.isArray(keys) ? keys : [keys];
          for (const k of keyList) {
            delete store[k];
          }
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

test('1. All subjects selected by default when no preferences stored', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseHash = 'test_course_1';
  const availableHashes = ['sub_math', 'sub_physics', 'sub_fop'];

  const resolved = await storageService.resolveSubjectPreferences(courseHash, availableHashes);

  assert.deepEqual(resolved, {
    sub_math: true,
    sub_physics: true,
    sub_fop: true
  });
});

test('2. Selecting one subject filters attendance and breakdown to only that subject', () => {
  const lectures = {
    records: [
      { hash: 'l1', course: { hash: 'sub_math', title: 'Math' }, attended: true },
      { hash: 'l2', course: { hash: 'sub_math', title: 'Math' }, attended: false },
      { hash: 'l3', course: { hash: 'sub_physics', title: 'Physics' }, attended: true },
      { hash: 'l4', course: { hash: 'sub_fop', title: 'FOP' }, attended: false }
    ],
    count: 4,
    isComplete: true
  };
  const learningCourse = {
    records: [
      { hash: 'sub_math', title: 'Math' },
      { hash: 'sub_physics', title: 'Physics' },
      { hash: 'sub_fop', title: 'FOP' }
    ]
  };

  const selectedHashes = ['sub_math'];

  // Overall filtered
  const filtered = attendanceCalculator.calculateFilteredOverallAttendance(lectures, selectedHashes, 75);
  assert.equal(filtered.selectedSubjectCount, 1);
  assert.equal(filtered.totalLectures, 2);
  assert.equal(filtered.attendedLectures, 1);
  assert.equal(filtered.eligibleLectures, 2);
  assert.equal(filtered.attendancePercentage, 50.0);
  assert.equal(filtered.isAuthoritative, false);
  assert.equal(filtered.label, 'Selected Subjects Attendance');

  // Breakdown filtered
  const breakdown = attendanceCalculator.calculateSubjectWiseAttendance(
    lectures,
    learningCourse,
    75,
    selectedHashes
  );
  assert.equal(breakdown.subjects.length, 1);
  assert.equal(breakdown.subjects[0].subjectHash, 'sub_math');
});

test('3. Selecting multiple subjects calculates metrics combining only selected subjects', () => {
  const lectures = {
    records: [
      // Math: 2 attended, 0 missed
      { hash: 'l1', course: { hash: 'sub_math', title: 'Math' }, attended: true },
      { hash: 'l2', course: { hash: 'sub_math', title: 'Math' }, attended: true },
      // Physics: 1 attended, 1 missed
      { hash: 'l3', course: { hash: 'sub_physics', title: 'Physics' }, attended: true },
      { hash: 'l4', course: { hash: 'sub_physics', title: 'Physics' }, attended: false },
      // FOP (unselected): 0 attended, 5 missed
      { hash: 'l5', course: { hash: 'sub_fop', title: 'FOP' }, attended: false },
      { hash: 'l6', course: { hash: 'sub_fop', title: 'FOP' }, attended: false },
      { hash: 'l7', course: { hash: 'sub_fop', title: 'FOP' }, attended: false },
      { hash: 'l8', course: { hash: 'sub_fop', title: 'FOP' }, attended: false },
      { hash: 'l9', course: { hash: 'sub_fop', title: 'FOP' }, attended: false }
    ],
    count: 9,
    isComplete: true
  };
  const learningCourse = {
    records: [
      { hash: 'sub_math', title: 'Math' },
      { hash: 'sub_physics', title: 'Physics' },
      { hash: 'sub_fop', title: 'FOP' }
    ]
  };

  const selectedHashes = ['sub_math', 'sub_physics'];

  const filtered = attendanceCalculator.calculateFilteredOverallAttendance(lectures, selectedHashes, 75);
  // Total: 4, Attended: 3, Missed: 1 -> 3/4 = 75.00%
  assert.equal(filtered.totalLectures, 4);
  assert.equal(filtered.attendedLectures, 3);
  assert.equal(filtered.missedLectures, 1);
  assert.equal(filtered.attendancePercentage, 75.0);

  const breakdown = attendanceCalculator.calculateSubjectWiseAttendance(
    lectures,
    learningCourse,
    75,
    selectedHashes
  );
  assert.equal(breakdown.subjects.length, 2);
  const foundHashes = breakdown.subjects.map((s) => s.subjectHash);
  assert.ok(foundHashes.includes('sub_math'));
  assert.ok(foundHashes.includes('sub_physics'));
  assert.equal(foundHashes.includes('sub_fop'), false);
});

test('4. Deselecting all subjects returns clear empty state and does not display misleading 0%', () => {
  const lectures = {
    records: [
      { hash: 'l1', course: { hash: 'sub_math', title: 'Math' }, attended: true },
      { hash: 'l2', course: { hash: 'sub_physics', title: 'Physics' }, attended: false }
    ],
    count: 2,
    isComplete: true
  };
  const learningCourse = {
    records: [{ hash: 'sub_math', title: 'Math' }, { hash: 'sub_physics', title: 'Physics' }]
  };

  const filtered = attendanceCalculator.calculateFilteredOverallAttendance(lectures, [], 75);
  assert.equal(filtered.completenessStatus, COMPLETENESS_STATUS.NO_DATA);
  assert.equal(filtered.totalLectures, 0);
  assert.equal(filtered.eligibleLectures, 0);
  assert.equal(filtered.attendancePercentage, null, 'Must be null, NOT misleading 0%');
  assert.equal(filtered.safeBunkMargin, null);
  assert.equal(filtered.mustAttendClasses, null);

  const breakdown = attendanceCalculator.calculateSubjectWiseAttendance(
    lectures,
    learningCourse,
    75,
    []
  );
  assert.equal(breakdown.subjects.length, 0);
});

test('5. Resetting to default selects all available subjects', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseHash = 'test_reset_course';
  const availableHashes = ['sub_1', 'sub_2', 'sub_3'];

  // Save partial preference
  await storageService.saveSubjectPreferences(courseHash, {
    sub_1: true,
    sub_2: false,
    sub_3: false
  });

  const beforeReset = await storageService.resolveSubjectPreferences(courseHash, availableHashes);
  assert.equal(beforeReset.sub_2, false);

  // Reset to default
  await storageService.resetSubjectPreferences(courseHash);

  const afterReset = await storageService.resolveSubjectPreferences(courseHash, availableHashes);
  assert.deepEqual(afterReset, {
    sub_1: true,
    sub_2: true,
    sub_3: true
  });
});

test('6. Preferences survive popup reload via chrome.storage.local', async () => {
  const mockChrome = createMockChromeStorage();
  globalThis.chrome = mockChrome;
  const courseHash = 'test_reload_course';

  // Popup 1: User saves preference
  await storageService.saveSubjectPreferences(courseHash, {
    sub_a: true,
    sub_b: false
  });

  // Popup 2: New session loads from storage
  const loaded = await storageService.getSubjectPreferences(courseHash);
  assert.ok(loaded);
  assert.equal(loaded.courseHash, courseHash);
  assert.equal(loaded.preferences.sub_a, true);
  assert.equal(loaded.preferences.sub_b, false);
});

test('7. Different preferences for different courses are completely independent', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseA = 'course_alpha_111';
  const courseB = 'course_beta_222';

  await storageService.saveSubjectPreferences(courseA, { sub_math: true, sub_physics: false });
  await storageService.saveSubjectPreferences(courseB, { sub_math: false, sub_physics: true });

  const prefsA = await storageService.getSubjectPreferences(courseA);
  const prefsB = await storageService.getSubjectPreferences(courseB);

  assert.equal(prefsA.preferences.sub_math, true);
  assert.equal(prefsA.preferences.sub_physics, false);
  assert.equal(prefsB.preferences.sub_math, false);
  assert.equal(prefsB.preferences.sub_physics, true);
});

test('8. Newly discovered subjects default to selected without overwriting existing preferences', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseHash = 'course_new_subjects';

  // User previously configured: sub_1 active, sub_2 disabled
  await storageService.saveSubjectPreferences(courseHash, {
    sub_1: true,
    sub_2: false
  });

  // Newton discovers new subjects: sub_3 and sub_4
  const currentDiscoveredHashes = ['sub_1', 'sub_2', 'sub_3', 'sub_4'];

  const resolved = await storageService.resolveSubjectPreferences(courseHash, currentDiscoveredHashes);

  // Existing preferences must NOT be overwritten
  assert.equal(resolved.sub_1, true);
  assert.equal(resolved.sub_2, false);

  // Newly discovered subjects must default to selected (true)
  assert.equal(resolved.sub_3, true);
  assert.equal(resolved.sub_4, true);
});

test('9. Filtered overall attendance calculation labels figure correctly and excludes unselected subjects', () => {
  const lectures = {
    records: [
      { hash: 'l1', course: { hash: 'sub_1' }, attended: true },
      { hash: 'l2', course: { hash: 'sub_1' }, attended: true },
      { hash: 'l3', course: { hash: 'sub_2' }, attended: true },
      { hash: 'l4', course: { hash: 'sub_2' }, attended: false },
      { hash: 'l5', course: { hash: 'sub_unselected' }, attended: false }
    ],
    count: 5,
    isComplete: true
  };

  const selectedHashes = ['sub_1', 'sub_2'];
  const res = attendanceCalculator.calculateFilteredOverallAttendance(lectures, selectedHashes, 75);

  assert.equal(res.label, 'Selected Subjects Attendance');
  assert.equal(res.isAuthoritative, false);
  assert.equal(res.totalLectures, 4);
  assert.equal(res.attendedLectures, 3);
  assert.equal(res.eligibleLectures, 4);
  assert.equal(res.missedLectures, 1);
  assert.equal(res.attendancePercentage, 75.0);
  assert.equal(res.isMeetingTarget, true);
});

test('10. Safe-to-miss calculation uses selected subjects only', () => {
  // 16 attended out of 20 eligible classes at 75% target
  // floor((100*16 - 75*20) / 75) = floor(100 / 75) = 1
  const records = [
    ...Array.from({ length: 16 }, (_, i) => ({
      hash: `sub1_${i}`,
      course: { hash: 'sub_selected' },
      attended: true
    })),
    ...Array.from({ length: 4 }, (_, i) => ({
      hash: `sub1_miss_${i}`,
      course: { hash: 'sub_selected' },
      attended: false
    })),
    // Unselected subject with 50 misses - MUST NOT affect safe bunk margin!
    ...Array.from({ length: 50 }, (_, i) => ({
      hash: `sub_other_${i}`,
      course: { hash: 'sub_ignored' },
      attended: false
    }))
  ];

  const lectures = { records, count: records.length, isComplete: true };

  const res = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_selected'], 75);
  assert.equal(res.attendedLectures, 16);
  assert.equal(res.eligibleLectures, 20);
  assert.equal(res.safeBunkMargin, 1);
  assert.equal(res.mustAttend.possible, true);
  assert.equal(res.mustAttendClasses, 0);

  // If target changes to 85%: ceil((85*20 - 1600)/(100 - 85)) = ceil(100 / 15) = 7
  const res85 = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_selected'], 85);
  assert.equal(res85.safeBunkMargin, 0);
  assert.equal(res85.mustAttendClasses, 7);
});

test('11. Waived and unknown attendance handling in filtered calculation', () => {
  const lectures = {
    records: [
      { hash: 'l1', course: { hash: 'sub_1' }, attended: true },
      { hash: 'l2', course: { hash: 'sub_1' }, attended: false },
      // Waived lecture: must be counted in exempted and excluded from denominator
      { hash: 'l3', course: { hash: 'sub_1' }, attendance_waived: true, attended: null },
      // Unknown lecture: missing attended field
      { hash: 'l4', course: { hash: 'sub_1' }, attended: undefined, attendance_waived: false },
      // Waived in another subject
      { hash: 'l5', course: { hash: 'sub_2' }, attendance_waived: true, attended: false },
      { hash: 'l6', course: { hash: 'sub_2' }, attended: true }
    ],
    count: 6,
    isComplete: true
  };

  const res = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_1', 'sub_2'], 75);

  assert.equal(res.totalLectures, 3, 'Total is strictly eligible lectures (attended + missed)');
  assert.equal(res.totalRecords, 6, 'Total raw records is preserved in totalRecords');
  assert.equal(res.attendedLectures, 2);
  assert.equal(res.missedLectures, 1);
  assert.equal(res.exemptedLectures, 2, 'Waived lectures counted as exempted');
  assert.equal(res.unknownLectures, 1, 'Missing attended counted as unknown');
  assert.equal(res.eligibleLectures, 3, 'Eligible denominator strictly excludes waived and unknown');
  // 2 attended out of 3 eligible = 66.67%
  assert.equal(res.attendancePercentage, 66.67);
  assert.equal(res.completenessStatus, COMPLETENESS_STATUS.PARTIAL_DATA);
  assert.ok(res.message.includes('unconfirmed'));
});

test('12. No selected subjects empty state does not display misleading 0% and disables safe-to-miss', () => {
  const lectures = {
    records: [{ hash: 'l1', course: { hash: 'sub_1' }, attended: false }],
    count: 1,
    isComplete: true
  };

  const res = attendanceCalculator.calculateFilteredOverallAttendance(lectures, [], 75);
  assert.equal(res.completenessStatus, COMPLETENESS_STATUS.NO_DATA);
  assert.equal(res.attendancePercentage, null);
  assert.equal(res.safeBunkMargin, null);
  assert.equal(res.mustAttend.possible, false);
  assert.equal(res.mustAttendClasses, null);
});

test('13. All subjects selected preserves Newton authoritative overall attendance', () => {
  const selfPerf = {
    total_lectures: 164,
    total_lectures_attended: 133,
    updatedAt: '2026-11-24T10:00:00.000Z'
  };

  const overall = attendanceCalculator.calculateOverallAttendance(selfPerf, 75);

  assert.equal(overall.isAuthoritative, true);
  assert.equal(overall.source, DATA_SOURCE.SELF_PERFORMANCE);
  assert.equal(overall.totalLectures, 164);
  assert.equal(overall.attendedLectures, 133);
  assert.equal(overall.missedLectures, 31);
  assert.equal(overall.attendancePercentage, 81.1);
  // Safe bunk at 75% target: floor((13300 - 12300)/75) = floor(1000/75) = 13
  assert.equal(overall.safeBunkMargin, 13);
  assert.equal(overall.isMeetingTarget, true);
});

test('Cohort distinctions such as Infinity and Ramanujan are preserved in discovered subjects', () => {
  const learningCourse = {
    records: [
      { hash: 'sub_inf_1', title: 'Mathematics-I - Infinity', short_display_name: 'Maths 1 - Infinity' },
      { hash: 'sub_ram_1', title: 'Mathematics-I - Ramanujan', short_display_name: 'Maths 1 - Ramanujan' }
    ]
  };
  const lectures = { records: [], count: 0, isComplete: false };

  const discovered = attendanceCalculator.getDiscoveredSubjects(lectures, learningCourse);
  assert.equal(discovered.length, 2);
  assert.equal(discovered[0].shortDisplayName, 'Maths 1 - Infinity');
  assert.equal(discovered[1].shortDisplayName, 'Maths 1 - Ramanujan');
  assert.notEqual(discovered[0].subjectHash, discovered[1].subjectHash);
});

test('14. Deselecting a subject decreases both attended and total counts strictly by that subject lectures', () => {
  // Course with 3 subjects:
  // Math: 10 attended, 2 missed (Total: 12)
  // Physics: 8 attended, 4 missed (Total: 12)
  // DSA: 12 attended, 0 missed (Total: 12)
  // Grand total for all 3: 30 attended, 6 missed, 36 total -> 30/36 = 83.33%
  const records = [
    // Math
    ...Array.from({ length: 10 }, (_, i) => ({ hash: `m_att_${i}`, course: { hash: 'sub_math' }, attended: true })),
    ...Array.from({ length: 2 }, (_, i) => ({ hash: `m_mis_${i}`, course: { hash: 'sub_math' }, attended: false })),
    // Physics
    ...Array.from({ length: 8 }, (_, i) => ({ hash: `p_att_${i}`, course: { hash: 'sub_physics' }, attended: true })),
    ...Array.from({ length: 4 }, (_, i) => ({ hash: `p_mis_${i}`, course: { hash: 'sub_physics' }, attended: false })),
    // DSA
    ...Array.from({ length: 12 }, (_, i) => ({ hash: `d_att_${i}`, course: { hash: 'sub_dsa' }, attended: true }))
  ];

  const lectures = { records, count: 36, isComplete: true };

  // Case A: All 3 subjects selected
  const all3 = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_math', 'sub_physics', 'sub_dsa'], 75);
  assert.equal(all3.attendedLectures, 30);
  assert.equal(all3.totalLectures, 36);
  assert.equal(all3.missedLectures, 6);
  assert.equal(all3.attendancePercentage, 83.33);

  // Case B: Deselect Math (10 attended, 2 missed)
  // Expected: Attended decreases by 10 (30 -> 20), Total decreases by 12 (36 -> 24), Missed decreases by 2 (6 -> 4)
  const withoutMath = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_physics', 'sub_dsa'], 75);
  assert.equal(withoutMath.attendedLectures, 20, 'Attended count must decrease by 10');
  assert.equal(withoutMath.totalLectures, 24, 'Total count must decrease by 12');
  assert.equal(withoutMath.missedLectures, 4, 'Missed count must decrease by 2');
  // 20 / 24 = 83.33%
  assert.equal(withoutMath.attendancePercentage, 83.33);

  // Case C: Further deselect Physics (8 attended, 4 missed) -> Only DSA left
  // Expected: Attended = 12, Total = 12, Missed = 0 -> 100.00%
  const dsaOnly = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_dsa'], 75);
  assert.equal(dsaOnly.attendedLectures, 12);
  assert.equal(dsaOnly.totalLectures, 12);
  assert.equal(dsaOnly.missedLectures, 0);
  assert.equal(dsaOnly.attendancePercentage, 100.0);
});

test('15. Deselecting a subject with heavy missed classes improves attendance percentage and safe bunk margin', () => {
  // Good subject: 20 attended, 0 missed
  // Bad subject: 0 attended, 20 missed
  const records = [
    ...Array.from({ length: 20 }, (_, i) => ({ hash: `g_${i}`, course: { hash: 'sub_good' }, attended: true })),
    ...Array.from({ length: 20 }, (_, i) => ({ hash: `b_${i}`, course: { hash: 'sub_bad' }, attended: false }))
  ];

  const lectures = { records, count: 40, isComplete: true };

  // Both selected: 20 / 40 = 50.00%, cannot bunk, must attend classes to reach 75%
  const both = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_good', 'sub_bad'], 75);
  assert.equal(both.attendedLectures, 20);
  assert.equal(both.totalLectures, 40);
  assert.equal(both.attendancePercentage, 50.0);
  assert.equal(both.isMeetingTarget, false);
  assert.equal(both.safeBunkMargin, 0);
  // ceil((75*40 - 2000)/25) = ceil(1000/25) = 40
  assert.equal(both.mustAttendClasses, 40);

  // Deselect bad subject:
  // Expected: 20 / 20 = 100.00%, safe bunk margin recalculates to floor((2000 - 1500)/75) = 6
  const goodOnly = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_good'], 75);
  assert.equal(goodOnly.attendedLectures, 20);
  assert.equal(goodOnly.totalLectures, 20);
  assert.equal(goodOnly.missedLectures, 0);
  assert.equal(goodOnly.attendancePercentage, 100.0);
  assert.equal(goodOnly.isMeetingTarget, true);
  assert.equal(goodOnly.safeBunkMargin, 6);
  assert.equal(goodOnly.mustAttendClasses, 0);
});

test('16. Deselecting a subject with waived or unknown records strictly excludes them from filtered metrics', () => {
  const records = [
    { hash: 'l1', course: { hash: 'sub_core' }, attended: true },
    { hash: 'l2', course: { hash: 'sub_core' }, attended: true },
    // Elective has 1 attended, 3 waived, 2 unknown
    { hash: 'l3', course: { hash: 'sub_elective' }, attended: true },
    { hash: 'l4', course: { hash: 'sub_elective' }, attendance_waived: true, attended: null },
    { hash: 'l5', course: { hash: 'sub_elective' }, attendance_waived: true, attended: null },
    { hash: 'l6', course: { hash: 'sub_elective' }, attendance_waived: true, attended: null },
    { hash: 'l7', course: { hash: 'sub_elective' }, attended: undefined },
    { hash: 'l8', course: { hash: 'sub_elective' }, attended: null }
  ];

  const lectures = { records, count: 8, isComplete: true };

  // When elective is selected:
  const withElective = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_core', 'sub_elective'], 75);
  assert.equal(withElective.attendedLectures, 3);
  assert.equal(withElective.totalLectures, 3); // 3 attended, 0 missed
  assert.equal(withElective.exemptedLectures, 3);
  assert.equal(withElective.unknownLectures, 2);
  assert.equal(withElective.completenessStatus, COMPLETENESS_STATUS.PARTIAL_DATA);

  // When elective is deselected:
  const coreOnly = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_core'], 75);
  assert.equal(coreOnly.attendedLectures, 2);
  assert.equal(coreOnly.totalLectures, 2);
  assert.equal(coreOnly.exemptedLectures, 0);
  assert.equal(coreOnly.unknownLectures, 0);
  assert.equal(coreOnly.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  assert.equal(coreOnly.attendancePercentage, 100.0);
});

// ============================================================================
// REGRESSION SUITE: SUBJECT FILTERING, AUTHORITATIVE SWITCHING & NEWTON INTEGRITY
// ============================================================================

const ALL_14_NEWTON_SUBJECTS = [
  { hash: 'drqp0vep2c8f', title: "Newton School of Technology'26 (ADYPU) - 1st Year Mini CP Camp", short_display_name: 'CP Camp' },
  { hash: 'v52cw1pteq0j', title: "Newton School of Technology'26 (ADYPU) - Professional Communication Infinity", short_display_name: 'Comms Infinity' },
  { hash: 'dxxwfchvyebi', title: "Newton School of Technology'26 (ADYPU) - Professional Communication Ramanujan", short_display_name: 'Comms Ramanujan' },
  { hash: 'rmxidhx9g70w', title: "Newton School of Technology'26 (ADYPU) - Competitive Programming", short_display_name: 'Competitive Prog' },
  { hash: 'qums8lds2d4c', title: "Newton School of Technology'26 (ADYPU) - Examination and Contests - Semester 1", short_display_name: 'Exam Sem 1' },
  { hash: 'hf6o22ffx9j0', title: "Newton School of Technology'26 (ADYPU) - Fundamentals of Programming - Infinity", short_display_name: 'FOP - Infinity' },
  { hash: 'ucz1cn38udvz', title: "Newton School of Technology'26 (ADYPU) - Fundamentals of Programming - Ramanujan", short_display_name: 'FOP - Ramanujan' },
  { hash: 'tmzc1yxupwo3', title: "Newton School of Technology'26 (ADYPU) - Learning How to Learn - Batch 1", short_display_name: 'LHL - Batch 1' },
  { hash: 'tp9cs9tba30d', title: "Newton School of Technology'26 (ADYPU) - Learning How to Learn - Ramanujan", short_display_name: 'LHL - Ramanujan' },
  { hash: 'u4oaaaabdwmh', title: "Newton School of Technology'26 (ADYPU) - Mathematics-I - Infinity", short_display_name: 'Maths 1 - Infinity' },
  { hash: 'y3gn5iulypy7', title: "Newton School of Technology'26 (ADYPU) - Mathematics-I - Ramanujan", short_display_name: 'Maths 1 - Ramanujan' },
  { hash: 'jxqc4f3iloq6', title: "Newton School of Technology'26 (ADYPU) - Fundamentals of Physics - Ramanujan", short_display_name: 'Physics - Ramanujan' },
  { hash: 'tt9w3ca0sbgg', title: "Newton School of Technology'26 (ADYPU) - System and AI Essentials - Infinity", short_display_name: 'SnAI - Infinity' },
  { hash: 'juy9ucqbgl0b', title: "Newton School of Technology'26 (ADYPU) - System and AI Essentials - Ramanujan", short_display_name: 'SnAI - Ramanujan' }
];

test('17. Deselecting LHL-Ramanujan, LHL-Batch 1, and Exam Sem 1 strictly excludes their records (0 lectures contributed)', () => {
  // In Newton's actual dataset, the 177 lecture records contain:
  // 136 attended, 31 missed, 1 waived, 9 unknown
  // qums8lds2d4c (Exam Sem 1), tmzc1yxupwo3 (LHL - Batch 1), tp9cs9tba30d (LHL - Ramanujan) have 0 lecture records.
  // Active subjects (Maths, FOP, Physics, SnAI, Comms) contain all 177 records.
  const activeSubjectHashes = [
    'ucz1cn38udvz', // FOP - Ramanujan
    'y3gn5iulypy7', // Maths 1 - Ramanujan
    'jxqc4f3iloq6', // Physics - Ramanujan
    'juy9ucqbgl0b', // SnAI - Ramanujan
    'dxxwfchvyebi'  // Comms Ramanujan
  ];

  const records = [
    // 136 Attended records distributed across active subjects
    ...Array.from({ length: 136 }, (_, i) => ({
      hash: `lec_att_${i}`,
      course: { hash: activeSubjectHashes[i % activeSubjectHashes.length] },
      attended: true,
      attendance_waived: false
    })),
    // 31 Missed records distributed across active subjects
    ...Array.from({ length: 31 }, (_, i) => ({
      hash: `lec_mis_${i}`,
      course: { hash: activeSubjectHashes[i % activeSubjectHashes.length] },
      attended: false,
      attendance_waived: false
    })),
    // 1 Waived record in active subject
    {
      hash: 'lec_waived_1',
      course: { hash: 'ucz1cn38udvz' },
      attended: false,
      attendance_waived: true
    },
    // 9 Unknown records in active subjects
    ...Array.from({ length: 9 }, (_, i) => ({
      hash: `lec_unk_${i}`,
      course: { hash: activeSubjectHashes[i % activeSubjectHashes.length] },
      attended: null,
      attendance_waived: null
    }))
  ];

  const lectures = { records, count: 177, isComplete: true };
  const all14Hashes = ALL_14_NEWTON_SUBJECTS.map((s) => s.hash);

  // Case 1: When all 14 subjects are selected in the lecture catalog:
  const allSelected = attendanceCalculator.calculateFilteredOverallAttendance(lectures, all14Hashes, 75);
  assert.equal(allSelected.selectedSubjectCount, 14);
  assert.equal(allSelected.totalRecords, 177);
  assert.equal(allSelected.attendedLectures, 136);
  assert.equal(allSelected.missedLectures, 31);
  assert.equal(allSelected.totalLectures, 167); // eligible: 136 + 31
  assert.equal(allSelected.exemptedLectures, 1);
  assert.equal(allSelected.unknownLectures, 9);
  assert.equal(allSelected.attendancePercentage, 81.44); // (136 / 167) * 100 = 81.4371% -> 81.44%

  // Case 2: Deselect the 3 named subjects (LHL-Ramanujan, LHL-Batch 1, Exam Sem 1)
  const deselectedHashes = ['tp9cs9tba30d', 'tmzc1yxupwo3', 'qums8lds2d4c'];
  const elevenSelectedHashes = all14Hashes.filter((h) => !deselectedHashes.includes(h));
  assert.equal(elevenSelectedHashes.length, 11);

  const elevenFiltered = attendanceCalculator.calculateFilteredOverallAttendance(lectures, elevenSelectedHashes, 75);
  // Numerical contribution of each of the 3 deselected subjects is strictly 0 attended, 0 missed, 0 waived, 0 total.
  // Therefore, 136 - 0 = 136, 167 - 0 = 167, 1 - 0 = 1, 9 - 0 = 9 -> exactly 81.44%.
  assert.equal(elevenFiltered.selectedSubjectCount, 11);
  assert.equal(elevenFiltered.totalRecords, 177);
  assert.equal(elevenFiltered.attendedLectures, 136);
  assert.equal(elevenFiltered.missedLectures, 31);
  assert.equal(elevenFiltered.totalLectures, 167);
  assert.equal(elevenFiltered.exemptedLectures, 1);
  assert.equal(elevenFiltered.unknownLectures, 9);
  assert.equal(elevenFiltered.attendancePercentage, 81.44);

  // Case 3: If lecture records DID exist for any of the 3 subjects (e.g. 5 attended, 2 missed for LHL-Ramanujan),
  // deselecting that subject strictly excludes its records and reduces the totals:
  const recordsWithLhl = [
    ...records,
    { hash: 'lhl_1', course: { hash: 'tp9cs9tba30d' }, attended: true, attendance_waived: false },
    { hash: 'lhl_2', course: { hash: 'tp9cs9tba30d' }, attended: true, attendance_waived: false },
    { hash: 'lhl_3', course: { hash: 'tp9cs9tba30d' }, attended: false, attendance_waived: false }
  ];
  const lecturesWithLhl = { records: recordsWithLhl, count: 180, isComplete: true };

  const withLhlIncluded = attendanceCalculator.calculateFilteredOverallAttendance(lecturesWithLhl, all14Hashes, 75);
  assert.equal(withLhlIncluded.attendedLectures, 138); // 136 + 2
  assert.equal(withLhlIncluded.totalLectures, 170); // 167 + 3

  const withLhlExcluded = attendanceCalculator.calculateFilteredOverallAttendance(lecturesWithLhl, elevenSelectedHashes, 75);
  assert.equal(withLhlExcluded.attendedLectures, 136, 'LHL attended records strictly excluded');
  assert.equal(withLhlExcluded.totalLectures, 167, 'LHL conducted records strictly excluded');
  assert.equal(withLhlExcluded.missedLectures, 31);
});

test('18. Selecting all 14 subjects switches to authoritative self_performance (133/164 = 81.10%) and never displays catalog 136/167 as authoritative', () => {
  // Authoritative self_performance data from Newton portal:
  const selfPerformanceData = {
    total_lectures: 164,
    total_lectures_attended: 133,
    updatedAt: '2026-11-24T10:00:00.000Z'
  };

  // Lecture catalog data with 177 records:
  const activeSubjectHashes = ['ucz1cn38udvz', 'y3gn5iulypy7', 'jxqc4f3iloq6'];
  const lectureRecords = [
    ...Array.from({ length: 136 }, (_, i) => ({
      hash: `lec_a_${i}`,
      course: { hash: activeSubjectHashes[i % activeSubjectHashes.length] },
      attended: true,
      attendance_waived: false
    })),
    ...Array.from({ length: 31 }, (_, i) => ({
      hash: `lec_m_${i}`,
      course: { hash: activeSubjectHashes[i % activeSubjectHashes.length] },
      attended: false,
      attendance_waived: false
    }))
  ];
  const lecturesData = { records: lectureRecords, count: 167, isComplete: true };
  const all14Hashes = ALL_14_NEWTON_SUBJECTS.map((s) => s.hash);

  // Authoritative Overall Metrics (When all subjects selected):
  const authoritativeMetrics = attendanceCalculator.calculateOverallAttendance(selfPerformanceData, 75);
  assert.equal(authoritativeMetrics.isAuthoritative, true);
  assert.equal(authoritativeMetrics.source, DATA_SOURCE.SELF_PERFORMANCE);
  assert.equal(authoritativeMetrics.attendedLectures, 133);
  assert.equal(authoritativeMetrics.totalLectures, 164);
  assert.equal(authoritativeMetrics.missedLectures, 31);
  assert.equal(authoritativeMetrics.attendancePercentage, 81.1); // 81.10%
  assert.equal(authoritativeMetrics.safeBunkMargin, 13);
  assert.equal(authoritativeMetrics.isMeetingTarget, true);

  // Filtered Catalog Metrics:
  const filteredMetrics = attendanceCalculator.calculateFilteredOverallAttendance(lecturesData, all14Hashes, 75);
  assert.equal(filteredMetrics.isAuthoritative, false);
  assert.equal(filteredMetrics.source, DATA_SOURCE.LECTURE_ALL);
  assert.equal(filteredMetrics.attendedLectures, 136);
  assert.equal(filteredMetrics.totalLectures, 167);
  assert.equal(filteredMetrics.attendancePercentage, 81.44);

  // Verify dashboard selection logic:
  // When all 14 subjects are selected:
  const selectedSubjectHashes = all14Hashes;
  const allSubjectsSelected = all14Hashes.length > 0 && selectedSubjectHashes.length === all14Hashes.length;
  const noSubjectsSelected = all14Hashes.length > 0 && selectedSubjectHashes.length === 0;
  const isFiltered = all14Hashes.length > 0 && !allSubjectsSelected && !noSubjectsSelected;

  assert.equal(allSubjectsSelected, true);
  assert.equal(isFiltered, false);
  assert.equal(noSubjectsSelected, false);

  // When isFiltered is false, the UI displays authoritativeMetrics (133/164 = 81.10%), NOT filteredMetrics (136/167)
  const displayedMetrics = isFiltered ? filteredMetrics : authoritativeMetrics;
  assert.equal(displayedMetrics.isAuthoritative, true);
  assert.equal(displayedMetrics.attendedLectures, 133);
  assert.equal(displayedMetrics.totalLectures, 164);
  assert.equal(displayedMetrics.attendancePercentage, 81.1);
  assert.notEqual(displayedMetrics.attendedLectures, 136);
  assert.notEqual(displayedMetrics.totalLectures, 167);
});

test('19. All 14 selected preferences are correctly recognized across storage, toggle, and defaults', async () => {
  globalThis.chrome = createMockChromeStorage();
  const courseHash = 'test_newton_course_14';
  const all14Hashes = ALL_14_NEWTON_SUBJECTS.map((s) => s.hash);

  // 1. Initial / default resolution: All 14 subjects resolve to true
  const initialPrefs = await storageService.resolveSubjectPreferences(courseHash, all14Hashes);
  assert.equal(Object.keys(initialPrefs).length, 14);
  for (const h of all14Hashes) {
    assert.equal(initialPrefs[h], true);
  }

  const selectedInitial = all14Hashes.filter((h) => initialPrefs[h] !== false);
  assert.equal(selectedInitial.length, 14);
  assert.equal(selectedInitial.length === all14Hashes.length, true);

  // 2. User deselects 3 subjects
  const deselectedHashes = ['tp9cs9tba30d', 'tmzc1yxupwo3', 'qums8lds2d4c'];
  const partialPrefs = { ...initialPrefs };
  for (const h of deselectedHashes) {
    partialPrefs[h] = false;
  }
  await storageService.saveSubjectPreferences(courseHash, partialPrefs);

  const savedPartial = await storageService.resolveSubjectPreferences(courseHash, all14Hashes);
  const selected11 = all14Hashes.filter((h) => savedPartial[h] !== false);
  assert.equal(selected11.length, 11);
  const isFiltered11 = all14Hashes.length > 0 && selected11.length !== all14Hashes.length && selected11.length !== 0;
  assert.equal(isFiltered11, true);

  // 3. User selects all 14 subjects (via Select All or checking all)
  const allTruePrefs = {};
  for (const h of all14Hashes) {
    allTruePrefs[h] = true;
  }
  await storageService.saveSubjectPreferences(courseHash, allTruePrefs);

  const savedAll = await storageService.resolveSubjectPreferences(courseHash, all14Hashes);
  const selectedAll = all14Hashes.filter((h) => savedAll[h] !== false);
  assert.equal(selectedAll.length, 14);
  const allSelectedNow = all14Hashes.length > 0 && selectedAll.length === all14Hashes.length;
  const isFilteredNow = all14Hashes.length > 0 && !allSelectedNow && selectedAll.length !== 0;

  assert.equal(allSelectedNow, true);
  assert.equal(isFilteredNow, false);
});

test('20. Filtered result cannot accidentally be displayed as authoritative even if self_performance is missing', () => {
  const lectures = {
    records: [
      { hash: 'l1', course: { hash: 'sub_a' }, attended: true },
      { hash: 'l2', course: { hash: 'sub_a' }, attended: false }
    ],
    count: 2,
    isComplete: true
  };

  // Even if filtered attendance is calculated over all available subjects:
  const filtered = attendanceCalculator.calculateFilteredOverallAttendance(lectures, ['sub_a'], 75);
  assert.equal(filtered.isAuthoritative, false);
  assert.equal(filtered.label, 'Selected Subjects Attendance');
  assert.equal(filtered.source, DATA_SOURCE.LECTURE_ALL);

  // When self_performance is missing/null:
  const overall = attendanceCalculator.calculateOverallAttendance(null, 75);
  assert.equal(overall.isAuthoritative, false);
  assert.equal(overall.completenessStatus, COMPLETENESS_STATUS.NO_DATA);
  assert.equal(overall.attendancePercentage, 0);

  // Neither result can be falsely marked authoritative
  assert.equal(filtered.isAuthoritative, false);
  assert.equal(overall.isAuthoritative, false);
});

test('21. Subject hash mapping works with actual Newton response structures (nested course.hash vs learning_course.hash)', () => {
  // Actual Newton learning_course/all/ payload structure:
  const learningCourseData = {
    records: ALL_14_NEWTON_SUBJECTS.map((s) => ({
      hash: s.hash,
      title: s.title,
      short_display_name: s.short_display_name
    }))
  };

  // Actual Newton lecture/all/ payload structure with nested course object:
  const lectureRecords = [
    {
      hash: 'lec_fop_101',
      title: 'Python Functions',
      course: {
        hash: 'ucz1cn38udvz',
        short_display_name: 'FOP - Ramanujan',
        title: "Newton School of Technology'26 (ADYPU) - Fundamentals of Programming - Ramanujan"
      },
      attended: true,
      attendance_waived: false
    },
    {
      hash: 'lec_math_101',
      title: 'Calculus Limits',
      course: {
        hash: 'y3gn5iulypy7',
        short_display_name: 'Maths 1 - Ramanujan',
        title: "Newton School of Technology'26 (ADYPU) - Mathematics-I - Ramanujan"
      },
      attended: false,
      attendance_waived: false
    },
    {
      hash: 'lec_physics_101',
      title: 'Electromagnetism',
      course: {
        hash: 'jxqc4f3iloq6',
        short_display_name: 'Physics - Ramanujan',
        title: "Newton School of Technology'26 (ADYPU) - Fundamentals of Physics - Ramanujan"
      },
      attended: true,
      attendance_waived: false
    }
  ];

  const lecturesData = { records: lectureRecords, count: 3, isComplete: true };

  // 1. Verify getDiscoveredSubjects extracts all 14 subjects correctly
  const discovered = attendanceCalculator.getDiscoveredSubjects(lecturesData, learningCourseData);
  assert.equal(discovered.length, 14);
  const discoveredHashes = discovered.map((d) => d.subjectHash);
  for (const s of ALL_14_NEWTON_SUBJECTS) {
    assert.ok(discoveredHashes.includes(s.hash), `Discovered subjects must include ${s.short_display_name}`);
  }

  // 2. Verify calculateSubjectWiseAttendance correctly matches nested course.hash to learning_course.hash
  const subjectWise = attendanceCalculator.calculateSubjectWiseAttendance(lecturesData, learningCourseData, 75);
  assert.equal(subjectWise.completenessStatus, COMPLETENESS_STATUS.COMPLETE);
  assert.equal(subjectWise.subjects.length, 3); // 3 subjects with lectures

  const fopSub = subjectWise.subjects.find((s) => s.subjectHash === 'ucz1cn38udvz');
  assert.ok(fopSub);
  assert.equal(fopSub.shortDisplayName, 'FOP - Ramanujan');
  assert.equal(fopSub.attendedLectures, 1);
  assert.equal(fopSub.totalLectures, 1);
  assert.equal(fopSub.attendancePercentage, 100.0);

  const mathSub = subjectWise.subjects.find((s) => s.subjectHash === 'y3gn5iulypy7');
  assert.ok(mathSub);
  assert.equal(mathSub.shortDisplayName, 'Maths 1 - Ramanujan');
  assert.equal(mathSub.attendedLectures, 0);
  assert.equal(mathSub.totalLectures, 1);
  assert.equal(mathSub.attendancePercentage, 0.0);

  // 3. Verify filtering by learning_course.hash correctly isolates the nested lecture.course.hash
  const filterFopOnly = attendanceCalculator.calculateFilteredOverallAttendance(lecturesData, ['ucz1cn38udvz'], 75);
  assert.equal(filterFopOnly.attendedLectures, 1);
  assert.equal(filterFopOnly.totalLectures, 1);
  assert.equal(filterFopOnly.attendancePercentage, 100.0);
});

