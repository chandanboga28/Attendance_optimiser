/**
 * Newton Attendance Optimiser - Attendance & Optimization Engine
 *
 * Implements authoritative overall metrics, safe bunk calculations,
 * recovery (must-attend) calculations, and subject-wise breakdown.
 *
 * MATHEMATICAL SPECIFICATION:
 * - Safe bunk margin: M = floor((100*A - P*T) / P)
 * - Must attend recovery: N = ceil((P*T - 100*A) / (100 - P))
 * where A = attended classes, T = total classes, P = target percentage.
 */

export const COMPLETENESS_STATUS = {
  COMPLETE: 'COMPLETE',
  PARTIAL_DATA: 'PARTIAL_DATA',
  NO_DATA: 'NO_DATA',
  INVALID_DATA: 'INVALID_DATA'
};

export const SUBJECT_ATTENDANCE_STATUS = {
  ON_TRACK: 'ON_TRACK',
  AT_RISK: 'AT_RISK',
  BELOW_TARGET: 'BELOW_TARGET',
  NO_DATA: 'NO_DATA'
};

export const DATA_SOURCE = {
  SELF_PERFORMANCE: 'self_performance',
  LECTURE_ALL: 'lecture_all'
};

/**
 * Formats ISO date string to a human-readable format without inventing fake dates.
 * @param {string|null} dateString
 * @returns {string} Formatted date (e.g. "Nov 24, 2026") or "Date unavailable"
 */
export function formatLectureDate(dateString) {
  if (!dateString || typeof dateString !== 'string') {
    return 'Date unavailable';
  }
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) {
      return 'Date unavailable';
    }
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return 'Date unavailable';
  }
}

export const attendanceCalculator = {
  /**
   * Calculates maximum consecutive classes that can safely be missed
   * while maintaining at least the target percentage.
   *
   * Formula: M = floor((100*A - P*T) / P)
   *
   * @param {number} attended - Classes attended (A)
   * @param {number} total - Total classes conducted (T)
   * @param {number} [targetPercentage=75] - Target percentage (P)
   * @returns {number|null} Non-negative integer representing safe classes to miss, or null if inputs invalid
   */
  calculateSafeBunkMargin(attended, total, targetPercentage = 75) {
    if (
      typeof attended !== 'number' ||
      typeof total !== 'number' ||
      typeof targetPercentage !== 'number' ||
      Number.isNaN(attended) ||
      Number.isNaN(total) ||
      Number.isNaN(targetPercentage)
    ) {
      return null;
    }

    // Do not silently clamp invalid data
    if (attended < 0 || total < 0 || attended > total || targetPercentage <= 0 || targetPercentage > 100) {
      return null;
    }

    if (total === 0 || attended === 0) {
      return 0;
    }

    const A = attended;
    const T = total;
    const P = targetPercentage;

    const currentPercentage = (A / T) * 100;
    if (currentPercentage < P) {
      return 0; // Below target, cannot afford to miss any classes
    }

    const margin = Math.floor((100 * A - P * T) / P);
    return Math.max(0, margin);
  },

  /**
   * Calculates minimum consecutive classes that must be attended
   * to bring attendance up to the target percentage.
   *
   * Formula: N = ceil((P*T - 100*A) / (100 - P))
   *
   * Replaces Infinity with a JSON-safe representation.
   *
   * @param {number} attended - Classes attended (A)
   * @param {number} total - Total classes conducted (T)
   * @param {number} [targetPercentage=75] - Target percentage (P)
   * @returns {{possible: boolean, requiredClasses: number|null, explanation: string|null}}
   */
  calculateMustAttendClasses(attended, total, targetPercentage = 75) {
    if (
      typeof attended !== 'number' ||
      typeof total !== 'number' ||
      typeof targetPercentage !== 'number' ||
      Number.isNaN(attended) ||
      Number.isNaN(total) ||
      Number.isNaN(targetPercentage)
    ) {
      return {
        possible: false,
        requiredClasses: null,
        explanation: 'Invalid or non-numeric attendance parameters.'
      };
    }

    // Do not silently clamp invalid data
    if (attended < 0 || total < 0 || attended > total) {
      return {
        possible: false,
        requiredClasses: null,
        explanation: 'Invalid attendance data: attended classes cannot be negative or exceed total classes.'
      };
    }

    if (targetPercentage <= 0) {
      return {
        possible: true,
        requiredClasses: 0,
        explanation: 'Target percentage is 0% or lower.'
      };
    }

    if (total === 0) {
      return {
        possible: true,
        requiredClasses: 0,
        explanation: 'No classes have been conducted yet.'
      };
    }

    const A = attended;
    const T = total;
    const P = targetPercentage;

    const currentPercentage = (A / T) * 100;
    if (currentPercentage >= P) {
      return {
        possible: true,
        requiredClasses: 0,
        explanation: 'Attendance target is already met or exceeded.'
      };
    }

    // Edge case: Target of 100%
    if (P >= 100) {
      if (A < T) {
        return {
          possible: false,
          requiredClasses: null,
          explanation: 'Target of 100% attendance is mathematically impossible once any class has been missed.'
        };
      }
      return {
        possible: true,
        requiredClasses: 0,
        explanation: '100% attendance target is currently met.'
      };
    }

    const required = Math.ceil((P * T - 100 * A) / (100 - P));
    return {
      possible: true,
      requiredClasses: Math.max(0, required),
      explanation: null
    };
  },

  /**
   * Authoritative overall attendance calculation using self_performance data.
   *
   * @param {object} selfPerformanceData - Object containing total_lectures & total_lectures_attended
   * @param {number} [targetPercentage=75] - Target percentage
   * @returns {object} Authoritative overall attendance metrics & recommendations
   */
  calculateOverallAttendance(selfPerformanceData, targetPercentage = 75) {
    const validTarget =
      typeof targetPercentage === 'number' && targetPercentage > 0 && targetPercentage <= 100
        ? targetPercentage
        : 75;

    if (!selfPerformanceData || typeof selfPerformanceData !== 'object') {
      return {
        source: DATA_SOURCE.SELF_PERFORMANCE,
        isAuthoritative: false,
        completenessStatus: COMPLETENESS_STATUS.NO_DATA,
        message: 'No attendance performance data recorded yet.',
        lastUpdatedAt: null,
        totalLectures: 0,
        attendedLectures: 0,
        missedLectures: 0,
        attendancePercentage: 0,
        targetPercentage: validTarget,
        isMeetingTarget: false,
        safeBunkMargin: 0,
        mustAttend: {
          possible: false,
          requiredClasses: null,
          explanation: 'No data available.'
        },
        mustAttendClasses: null
      };
    }

    const { total_lectures, total_lectures_attended, updatedAt } = selfPerformanceData;

    // Reject non-numeric or invalid inputs explicitly without silent clamping
    if (
      typeof total_lectures !== 'number' ||
      typeof total_lectures_attended !== 'number' ||
      Number.isNaN(total_lectures) ||
      Number.isNaN(total_lectures_attended)
    ) {
      return {
        source: DATA_SOURCE.SELF_PERFORMANCE,
        isAuthoritative: false,
        completenessStatus: COMPLETENESS_STATUS.INVALID_DATA,
        message: 'Invalid non-numeric lecture counts in performance data.',
        lastUpdatedAt: updatedAt || null,
        totalLectures: total_lectures,
        attendedLectures: total_lectures_attended,
        missedLectures: null,
        attendancePercentage: null,
        targetPercentage: validTarget,
        isMeetingTarget: false,
        safeBunkMargin: null,
        mustAttend: {
          possible: false,
          requiredClasses: null,
          explanation: 'Cannot calculate recovery classes for invalid data.'
        },
        mustAttendClasses: null
      };
    }

    if (total_lectures < 0 || total_lectures_attended < 0 || total_lectures_attended > total_lectures) {
      return {
        source: DATA_SOURCE.SELF_PERFORMANCE,
        isAuthoritative: false,
        completenessStatus: COMPLETENESS_STATUS.INVALID_DATA,
        message: `Inconsistent attendance counts: attended (${total_lectures_attended}) cannot exceed total (${total_lectures}) or be negative.`,
        lastUpdatedAt: updatedAt || null,
        totalLectures: total_lectures,
        attendedLectures: total_lectures_attended,
        missedLectures: null,
        attendancePercentage: null,
        targetPercentage: validTarget,
        isMeetingTarget: false,
        safeBunkMargin: null,
        mustAttend: {
          possible: false,
          requiredClasses: null,
          explanation: 'Cannot calculate recovery classes for inconsistent data.'
        },
        mustAttendClasses: null
      };
    }

    const totalLectures = total_lectures;
    const attendedLectures = total_lectures_attended;
    const missedLectures = totalLectures - attendedLectures;

    const attendancePercentage =
      totalLectures > 0 ? Number(((attendedLectures / totalLectures) * 100).toFixed(2)) : 0;

    const isMeetingTarget = attendancePercentage >= validTarget;
    const safeBunkMargin = this.calculateSafeBunkMargin(
      attendedLectures,
      totalLectures,
      validTarget
    );
    const mustAttend = this.calculateMustAttendClasses(
      attendedLectures,
      totalLectures,
      validTarget
    );

    return {
      source: DATA_SOURCE.SELF_PERFORMANCE,
      isAuthoritative: true,
      completenessStatus: COMPLETENESS_STATUS.COMPLETE,
      lastUpdatedAt: updatedAt || null,
      totalLectures,
      attendedLectures,
      missedLectures,
      attendancePercentage,
      targetPercentage: validTarget,
      isMeetingTarget,
      safeBunkMargin,
      mustAttend,
      mustAttendClasses: mustAttend.possible ? mustAttend.requiredClasses : null
    };
  },

  /**
   * Subject-wise attendance calculation using learning_course and lecture/all data.
   *
   * STRICT INTEGRITY RULE:
   * Returns an explicit PARTIAL_DATA state whenever lecture records are incomplete.
   * Never calculates subject-wise percentages from incomplete pagination subsets.
   *
   * @param {object} lecturesData - Object containing { records, count, isComplete, updatedAt }
   * @param {object} learningCourseData - Object containing { records, count, updatedAt }
   * @param {number} [targetPercentage=75] - Target percentage
   * @param {Array<string>|Set<string>|null} [selectedSubjectHashes=null] - Optional selected subject hashes to filter by
   * @returns {object} Subject-wise attendance breakdown or explicit PARTIAL_DATA state
   */
  calculateSubjectWiseAttendance(
    lecturesData,
    learningCourseData,
    targetPercentage = 75,
    selectedSubjectHashes = null
  ) {
    const validTarget =
      typeof targetPercentage === 'number' && targetPercentage > 0 && targetPercentage <= 100
        ? targetPercentage
        : 75;

    const loadedRecords = Array.isArray(lecturesData?.records) ? lecturesData.records : [];
    const expectedCount = typeof lecturesData?.count === 'number' ? lecturesData.count : 0;
    const isComplete = Boolean(
      lecturesData?.isComplete && loadedRecords.length >= expectedCount && expectedCount > 0
    );

    // Guard against incomplete / partial pagination datasets
    if (!isComplete) {
      return {
        source: DATA_SOURCE.LECTURE_ALL,
        isAuthoritative: false,
        completenessStatus: COMPLETENESS_STATUS.PARTIAL_DATA,
        message: `Incomplete lecture records (${loadedRecords.length}/${expectedCount} loaded). Subject-wise attendance requires the full lecture history.`,
        totalRecordsLoaded: loadedRecords.length,
        totalRecordsExpected: expectedCount,
        lastUpdatedAt: lecturesData?.updatedAt || null,
        subjects: []
      };
    }

    // Full dataset available - group lectures by subject
    const subjectMap = new Map();

    const learningCourses = Array.isArray(learningCourseData?.records)
      ? learningCourseData.records
      : [];

    for (const sub of learningCourses) {
      if (sub && sub.hash) {
        subjectMap.set(sub.hash, {
          subjectHash: sub.hash,
          subjectTitle: sub.title || 'Untitled Subject',
          shortDisplayName: sub.short_display_name || sub.title || 'Subject',
          totalLectures: 0,
          attendedLectures: 0,
          missedLectures: 0,
          exemptedLectures: 0,
          unknownLectures: 0,
          eligibleLectures: 0,
          attendancePercentage: 0,
          isProvisional: false,
          safeBunkMargin: 0,
          mustAttend: {
            possible: true,
            requiredClasses: 0,
            explanation: null
          },
          mustAttendClasses: 0,
          isMeetingTarget: true
        });
      }
    }

    for (const lec of loadedRecords) {
      if (!lec) continue;

      const courseObj = typeof lec.course === 'object' && lec.course ? lec.course : null;
      const subHash =
        courseObj?.hash || (typeof lec.course === 'string' ? lec.course : 'unknown_subject');

      if (!subjectMap.has(subHash)) {
        subjectMap.set(subHash, {
          subjectHash: subHash,
          subjectTitle: courseObj?.title || 'General',
          shortDisplayName: courseObj?.short_display_name || courseObj?.title || 'General',
          totalLectures: 0,
          attendedLectures: 0,
          missedLectures: 0,
          exemptedLectures: 0,
          unknownLectures: 0,
          eligibleLectures: 0,
          attendancePercentage: 0,
          isProvisional: false,
          safeBunkMargin: 0,
          mustAttend: {
            possible: true,
            requiredClasses: 0,
            explanation: null
          },
          mustAttendClasses: 0,
          isMeetingTarget: true
        });
      }

      const subEntry = subjectMap.get(subHash);
      subEntry.totalLectures += 1;

      // Strict attendance categorization
      const isWaived = lec.attendance_waived === true;
      const attendedVal =
        typeof lec.attended === 'boolean'
          ? lec.attended
          : typeof lec.is_attended === 'boolean'
          ? lec.is_attended
          : null;

      if (isWaived) {
        subEntry.exemptedLectures += 1;
      } else if (attendedVal === true) {
        subEntry.attendedLectures += 1;
      } else if (attendedVal === false) {
        subEntry.missedLectures += 1;
      } else {
        // Missing or non-boolean attendance (e.g. null, undefined)
        subEntry.unknownLectures += 1;
      }
    }

    const subjects = [];
    let courseHasUnknownRecords = false;

    for (const sub of subjectMap.values()) {
      if (sub.totalLectures > 0) {
        sub.eligibleLectures = sub.attendedLectures + sub.missedLectures;
        sub.isProvisional = sub.unknownLectures > 0;
        if (sub.isProvisional) {
          courseHasUnknownRecords = true;
        }

        // Calculate percentage using only records with explicitly known and eligible attendance
        if (sub.eligibleLectures > 0) {
          sub.attendancePercentage = Number(
            ((sub.attendedLectures / sub.eligibleLectures) * 100).toFixed(2)
          );
          sub.isMeetingTarget = sub.attendancePercentage >= validTarget;
        } else {
          // If all records are waived or unknown, display N/A rather than a misleading 0%
          sub.attendancePercentage = null;
          sub.isMeetingTarget = true;
        }

        sub.safeBunkMargin = this.calculateSafeBunkMargin(
          sub.attendedLectures,
          sub.eligibleLectures,
          validTarget
        );
        sub.mustAttend = this.calculateMustAttendClasses(
          sub.attendedLectures,
          sub.eligibleLectures,
          validTarget
        );
        sub.mustAttendClasses = sub.mustAttend.possible ? sub.mustAttend.requiredClasses : null;
        subjects.push(sub);
      }
    }

    subjects.sort((a, b) => {
      if (a.attendancePercentage === null && b.attendancePercentage === null) return 0;
      if (a.attendancePercentage === null) return 1;
      if (b.attendancePercentage === null) return -1;
      return a.attendancePercentage - b.attendancePercentage;
    });

    let finalSubjects = subjects;
    if (selectedSubjectHashes !== null && selectedSubjectHashes !== undefined) {
      const selectedSet = new Set(
        Array.isArray(selectedSubjectHashes)
          ? selectedSubjectHashes
          : selectedSubjectHashes instanceof Set
          ? Array.from(selectedSubjectHashes)
          : []
      );
      finalSubjects = subjects.filter((s) => selectedSet.has(s.subjectHash));
    }

    // Check if any displayed subject has unconfirmed / unknown attendance
    const hasUnknownInSelected = finalSubjects.some((s) => s.unknownLectures > 0);

    if (hasUnknownInSelected) {
      return {
        source: DATA_SOURCE.LECTURE_ALL,
        isAuthoritative: false,
        completenessStatus: COMPLETENESS_STATUS.PARTIAL_DATA,
        message:
          'Some lecture records have unconfirmed or missing attendance data. Subject attendance is provisional until records are refreshed from Newton.',
        totalRecordsLoaded: loadedRecords.length,
        totalRecordsExpected: expectedCount,
        lastUpdatedAt: lecturesData?.updatedAt || null,
        subjects: finalSubjects
      };
    }

    return {
      source: DATA_SOURCE.LECTURE_ALL,
      isAuthoritative: true,
      completenessStatus: COMPLETENESS_STATUS.COMPLETE,
      message: null,
      totalRecordsLoaded: loadedRecords.length,
      totalRecordsExpected: expectedCount,
      lastUpdatedAt: lecturesData?.updatedAt || null,
      subjects: finalSubjects
    };
  },

  /**
   * Discovers and extracts all unique subjects available for a course from
   * learning_course and lecture records, preserving cohort distinctions (e.g. Infinity, Ramanujan).
   *
   * @param {object} lecturesData
   * @param {object} learningCourseData
   * @returns {Array<{ subjectHash: string, subjectTitle: string, shortDisplayName: string }>}
   */
  getDiscoveredSubjects(lecturesData, learningCourseData) {
    const subjectMap = new Map();

    const learningCourses = Array.isArray(learningCourseData?.records)
      ? learningCourseData.records
      : [];

    for (const sub of learningCourses) {
      if (sub && sub.hash) {
        subjectMap.set(sub.hash, {
          subjectHash: sub.hash,
          subjectTitle: sub.title || 'Untitled Subject',
          shortDisplayName: sub.short_display_name || sub.title || 'Subject'
        });
      }
    }

    const loadedRecords = Array.isArray(lecturesData?.records) ? lecturesData.records : [];
    for (const lec of loadedRecords) {
      if (!lec) continue;
      const courseObj = typeof lec.course === 'object' && lec.course ? lec.course : null;
      const subHash =
        courseObj?.hash || (typeof lec.course === 'string' ? lec.course : null);

      if (subHash && !subjectMap.has(subHash)) {
        subjectMap.set(subHash, {
          subjectHash: subHash,
          subjectTitle: courseObj?.title || 'General',
          shortDisplayName: courseObj?.short_display_name || courseObj?.title || 'General'
        });
      }
    }

    return Array.from(subjectMap.values()).sort((a, b) =>
      a.shortDisplayName.localeCompare(b.shortDisplayName)
    );
  },

  /**
   * Calculates overall attendance and safe-to-miss metrics across ONLY selected subjects.
   *
   * Mathematical and Data Integrity Rules:
   * - Waived lectures are excluded from the denominator.
   * - Records with missing/unknown attendance are excluded from the percentage.
   * - Safe-to-miss margin uses selected subjects' eligible lecture totals and attendance.
   * - If no subjects are selected, returns explicit NO_DATA / empty state with null percentage (never 0%).
   * - Clearly labeled "Selected Subjects Attendance" and marked isAuthoritative: false.
   *
   * @param {object} lecturesData
   * @param {Array<string>|Set<string>} selectedSubjectHashes
   * @param {number} [targetPercentage=75]
   * @returns {object}
   */
  calculateFilteredOverallAttendance(lecturesData, selectedSubjectHashes, targetPercentage = 75) {
    const validTarget =
      typeof targetPercentage === 'number' && targetPercentage > 0 && targetPercentage <= 100
        ? targetPercentage
        : 75;

    const selectedSet = new Set(
      Array.isArray(selectedSubjectHashes)
        ? selectedSubjectHashes
        : selectedSubjectHashes instanceof Set
        ? Array.from(selectedSubjectHashes)
        : []
    );

    // Empty state: no subjects selected
    if (selectedSet.size === 0) {
      return {
        source: DATA_SOURCE.LECTURE_ALL,
        isAuthoritative: false,
        label: 'Selected Subjects Attendance',
        completenessStatus: COMPLETENESS_STATUS.NO_DATA,
        message: 'No subjects selected for tracking. Please select at least one subject in Settings.',
        totalLectures: 0,
        eligibleLectures: 0,
        totalRecords: 0,
        attendedLectures: 0,
        missedLectures: 0,
        exemptedLectures: 0,
        unknownLectures: 0,
        attendancePercentage: null,
        targetPercentage: validTarget,
        isMeetingTarget: false,
        safeBunkMargin: null,
        mustAttend: {
          possible: false,
          requiredClasses: null,
          explanation: 'No subjects are selected.'
        },
        mustAttendClasses: null,
        selectedSubjectCount: 0
      };
    }

    const loadedRecords = Array.isArray(lecturesData?.records) ? lecturesData.records : [];
    let totalSelectedLectures = 0;
    let attendedLectures = 0;
    let missedLectures = 0;
    let exemptedLectures = 0;
    let unknownLectures = 0;

    for (const lec of loadedRecords) {
      if (!lec) continue;

      const courseObj = typeof lec.course === 'object' && lec.course ? lec.course : null;
      const subHash =
        courseObj?.hash || (typeof lec.course === 'string' ? lec.course : 'unknown_subject');

      if (!selectedSet.has(subHash)) {
        continue;
      }

      totalSelectedLectures++;

      const isWaived = lec.attendance_waived === true;
      const attendedVal =
        typeof lec.attended === 'boolean'
          ? lec.attended
          : typeof lec.is_attended === 'boolean'
          ? lec.is_attended
          : null;

      if (isWaived) {
        exemptedLectures++;
      } else if (attendedVal === true) {
        attendedLectures++;
      } else if (attendedVal === false) {
        missedLectures++;
      } else {
        unknownLectures++;
      }
    }

    const eligibleLectures = attendedLectures + missedLectures;
    const isProvisional = unknownLectures > 0;

    let attendancePercentage = null;
    let isMeetingTarget = false;

    if (eligibleLectures > 0) {
      attendancePercentage = Number(((attendedLectures / eligibleLectures) * 100).toFixed(2));
      isMeetingTarget = attendancePercentage >= validTarget;
    }

    const safeBunkMargin =
      eligibleLectures > 0
        ? this.calculateSafeBunkMargin(attendedLectures, eligibleLectures, validTarget)
        : null;

    const mustAttend =
      eligibleLectures > 0
        ? this.calculateMustAttendClasses(attendedLectures, eligibleLectures, validTarget)
        : {
            possible: true,
            requiredClasses: 0,
            explanation:
              totalSelectedLectures > 0
                ? 'All lectures for selected subjects are exempted or unconfirmed.'
                : 'No lectures found for selected subjects.'
          };

    const mustAttendClasses = mustAttend.possible ? mustAttend.requiredClasses : null;

    const completenessStatus =
      totalSelectedLectures === 0
        ? COMPLETENESS_STATUS.NO_DATA
        : isProvisional
        ? COMPLETENESS_STATUS.PARTIAL_DATA
        : COMPLETENESS_STATUS.COMPLETE;

    return {
      source: DATA_SOURCE.LECTURE_ALL,
      isAuthoritative: false,
      label: 'Selected Subjects Attendance',
      completenessStatus,
      message:
        totalSelectedLectures === 0
          ? 'No lecture records found for selected subjects.'
          : isProvisional
          ? 'Some lecture records in the selected subjects have unconfirmed attendance. Attendance figure is provisional.'
          : null,
      totalLectures: eligibleLectures,
      eligibleLectures,
      totalRecords: totalSelectedLectures,
      attendedLectures,
      missedLectures,
      exemptedLectures,
      unknownLectures,
      attendancePercentage,
      targetPercentage: validTarget,
      isMeetingTarget,
      safeBunkMargin,
      mustAttend,
      mustAttendClasses,
      selectedSubjectCount: selectedSet.size
    };
  },

  /**
   * Calculates comprehensive attendance analysis and lecture history for a single subject.
   *
   * @param {object} lecturesData - Object containing { records, count, isComplete }
   * @param {object} learningCourseData - Object containing { records, count }
   * @param {string} subjectHash - Target subject hash to analyze
   * @param {number} [targetPercentage=75] - Target attendance percentage
   * @returns {object} Subject overview, insights, and sorted lecture history
   */
  calculateSingleSubjectAttendance(lecturesData, learningCourseData, subjectHash, targetPercentage = 75) {
    const validTarget =
      typeof targetPercentage === 'number' && targetPercentage > 0 && targetPercentage <= 100
        ? targetPercentage
        : 75;

    // Default metadata lookup
    let subjectTitle = 'Subject';
    let shortDisplayName = 'Subject';

    const learningCourses = Array.isArray(learningCourseData?.records)
      ? learningCourseData.records
      : [];

    for (const sub of learningCourses) {
      if (sub && sub.hash === subjectHash) {
        subjectTitle = sub.title || sub.short_display_name || 'Subject';
        shortDisplayName = sub.short_display_name || sub.title || 'Subject';
        break;
      }
    }

    const loadedRecords = Array.isArray(lecturesData?.records) ? lecturesData.records : [];
    const subjectLectures = [];

    let totalLectures = 0;
    let attendedLectures = 0;
    let missedLectures = 0;
    let exemptedLectures = 0;
    let unknownLectures = 0;

    for (const lec of loadedRecords) {
      if (!lec) continue;

      const courseObj = typeof lec.course === 'object' && lec.course ? lec.course : null;
      const subHash =
        courseObj?.hash || (typeof lec.course === 'string' ? lec.course : 'unknown_subject');

      // Strictly isolate subject; never combine Infinity and Ramanujan tracks
      if (subHash !== subjectHash) {
        continue;
      }

      // If title not found from learningCourses, infer from lecture's courseObj
      if (subjectTitle === 'Subject' && courseObj) {
        subjectTitle = courseObj.title || courseObj.short_display_name || 'Subject';
        shortDisplayName = courseObj.short_display_name || courseObj.title || 'Subject';
      }

      totalLectures++;

      const isWaived = lec.attendance_waived === true;
      const attendedVal =
        typeof lec.attended === 'boolean'
          ? lec.attended
          : typeof lec.is_attended === 'boolean'
          ? lec.is_attended
          : null;

      let status = 'unknown';
      let statusLabel = 'Unknown';

      if (isWaived) {
        exemptedLectures++;
        status = 'waived';
        statusLabel = 'Waived / Exempted';
      } else if (attendedVal === true) {
        attendedLectures++;
        status = 'attended';
        statusLabel = 'Attended';
      } else if (attendedVal === false) {
        missedLectures++;
        status = 'missed';
        statusLabel = 'Missed';
      } else {
        unknownLectures++;
        status = 'unknown';
        statusLabel = 'Unknown';
      }

      const dateField = lec.start_timestamp || lec.end_timestamp || null;

      subjectLectures.push({
        hash: lec.hash || `lec_${subjectLectures.length}`,
        title: lec.title || null,
        startTimestamp: lec.start_timestamp || null,
        endTimestamp: lec.end_timestamp || null,
        date: dateField,
        attended: attendedVal,
        attendanceWaived: isWaived,
        watched: typeof lec.watched === 'boolean' ? lec.watched : null,
        status,
        statusLabel
      });
    }

    // Sort chronological: newest first (descending by date)
    subjectLectures.sort((a, b) => {
      const timeA = a.date ? new Date(a.date).getTime() : 0;
      const timeB = b.date ? new Date(b.date).getTime() : 0;
      if (timeA !== timeB) {
        return timeB - timeA;
      }
      return (a.hash || '').localeCompare(b.hash || '');
    });

    const eligibleLectures = attendedLectures + missedLectures;
    const isProvisional = unknownLectures > 0;
    let attendancePercentage = null;
    let isMeetingTarget = false;

    if (eligibleLectures > 0) {
      attendancePercentage = Number(((attendedLectures / eligibleLectures) * 100).toFixed(2));
      isMeetingTarget = attendancePercentage >= validTarget;
    }

    const safeBunkMargin =
      eligibleLectures > 0
        ? this.calculateSafeBunkMargin(attendedLectures, eligibleLectures, validTarget)
        : 0;

    const mustAttend =
      eligibleLectures > 0
        ? this.calculateMustAttendClasses(attendedLectures, eligibleLectures, validTarget)
        : {
            possible: true,
            requiredClasses: 0,
            explanation:
              totalLectures > 0
                ? 'All lectures for this subject are waived or unconfirmed.'
                : 'No lectures conducted for this subject yet.'
          };

    const mustAttendClasses = mustAttend.possible ? mustAttend.requiredClasses : null;

    let status = SUBJECT_ATTENDANCE_STATUS.NO_DATA;
    let statusLabel = 'No Conducted Classes';

    if (eligibleLectures === 0) {
      status = SUBJECT_ATTENDANCE_STATUS.NO_DATA;
      statusLabel = exemptedLectures > 0 ? 'All Classes Waived' : 'No Conducted Classes';
    } else if (attendancePercentage < validTarget) {
      status = SUBJECT_ATTENDANCE_STATUS.BELOW_TARGET;
      statusLabel = 'Below Target';
    } else if (safeBunkMargin === 0) {
      status = SUBJECT_ATTENDANCE_STATUS.AT_RISK;
      statusLabel = 'At Risk';
    } else {
      status = SUBJECT_ATTENDANCE_STATUS.ON_TRACK;
      statusLabel = 'On Track';
    }

    return {
      subjectHash,
      subjectTitle,
      shortDisplayName,
      totalLectures,
      attendedLectures,
      missedLectures,
      exemptedLectures,
      unknownLectures,
      eligibleLectures,
      attendancePercentage,
      targetPercentage: validTarget,
      isMeetingTarget,
      status,
      statusLabel,
      isProvisional,
      safeBunkMargin,
      mustAttend,
      mustAttendClasses,
      lectures: subjectLectures
    };
  }
};
