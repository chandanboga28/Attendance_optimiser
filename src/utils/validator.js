/**
 * Newton Attendance Optimiser - Response Validator
 * Defensive validation helpers to verify API response shapes for all 4 captured endpoints.
 */

import { ENDPOINT_TYPES } from './endpointMatcher.js';

export const validator = {
  /**
   * Validates /api/v2/course/h/{course_hash}/self_performance/
   */
  validateSelfPerformance(data) {
    const errors = [];

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return {
        isValid: false,
        errors: ['Payload is not a valid JSON object'],
        summary: { totalLecturesPresent: false, attendedPresent: false }
      };
    }

    const hasTotalLectures = typeof data.total_lectures === 'number';
    const hasAttended = typeof data.total_lectures_attended === 'number';

    if (!hasTotalLectures) {
      errors.push("Missing or non-numeric field: 'total_lectures'");
    } else if (data.total_lectures < 0) {
      errors.push("'total_lectures' cannot be negative");
    }

    if (!hasAttended) {
      errors.push("Missing or non-numeric field: 'total_lectures_attended'");
    } else if (data.total_lectures_attended < 0) {
      errors.push("'total_lectures_attended' cannot be negative");
    }

    if (hasTotalLectures && hasAttended && data.total_lectures_attended > data.total_lectures) {
      errors.push(
        `Inconsistent data: 'total_lectures_attended' (${data.total_lectures_attended}) exceeds 'total_lectures' (${data.total_lectures})`
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
      summary: {
        totalLecturesPresent: hasTotalLectures,
        attendedPresent: hasAttended,
        totalLectures: hasTotalLectures ? data.total_lectures : 0,
        attendedLectures: hasAttended ? data.total_lectures_attended : 0
      }
    };
  },

  /**
   * Validates /api/v2/course/h/{course_hash}/lecture/all/
   * Expected format: { count: number, next: string|null, previous: string|null, results: Array<Lecture> }
   */
  validateLectureAll(data) {
    const errors = [];

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return {
        isValid: false,
        errors: ['Lecture response is not an object'],
        summary: { count: 0, resultsCount: 0 }
      };
    }

    if (!Array.isArray(data.results)) {
      errors.push("Missing or invalid 'results' array in lecture response");
      return {
        isValid: false,
        errors,
        summary: { count: typeof data.count === 'number' ? data.count : 0, resultsCount: 0 }
      };
    }

    const count = typeof data.count === 'number' ? data.count : data.results.length;

    let validRecords = 0;
    for (const item of data.results) {
      if (item && typeof item === 'object' && typeof item.hash === 'string') {
        validRecords++;
      }
    }

    if (data.results.length > 0 && validRecords === 0) {
      errors.push('Lecture results do not contain valid lecture hashes');
    }

    return {
      isValid: errors.length === 0,
      errors,
      summary: {
        count,
        resultsCount: data.results.length,
        validRecords,
        hasNext: Boolean(data.next),
        hasPrevious: Boolean(data.previous)
      }
    };
  },

  /**
   * Validates /api/v2/course/h/{course_hash}/calendar_entity/all/
   * Expected format: Array<CalendarEntity>
   */
  validateCalendarEntityAll(data) {
    const errors = [];

    if (!Array.isArray(data)) {
      return {
        isValid: false,
        errors: ['Calendar response is not an array'],
        summary: { entityCount: 0 }
      };
    }

    let validCount = 0;
    for (const item of data) {
      if (item && typeof item === 'object' && (item.hash || item.title)) {
        validCount++;
      }
    }

    return {
      isValid: true,
      errors,
      summary: {
        entityCount: data.length,
        validCount
      }
    };
  },

  /**
   * Validates /api/v2/course/h/{course_hash}/learning_course/all/
   * Expected format: Array<LearningCourseSubject>
   */
  validateLearningCourseAll(data) {
    const errors = [];

    if (!Array.isArray(data)) {
      return {
        isValid: false,
        errors: ['Learning course response is not an array'],
        summary: { subjectCount: 0 }
      };
    }

    let validSubjects = 0;
    for (const item of data) {
      if (item && typeof item === 'object' && (item.hash || item.title)) {
        validSubjects++;
      }
    }

    return {
      isValid: true,
      errors,
      summary: {
        subjectCount: data.length,
        validSubjects
      }
    };
  },

  /**
   * Dispatches validation according to endpoint type.
   */
  validateByEndpoint(endpointType, data) {
    switch (endpointType) {
      case ENDPOINT_TYPES.SELF_PERFORMANCE:
        return this.validateSelfPerformance(data);
      case ENDPOINT_TYPES.LECTURE_ALL:
        return this.validateLectureAll(data);
      case ENDPOINT_TYPES.CALENDAR_ENTITY_ALL:
        return this.validateCalendarEntityAll(data);
      case ENDPOINT_TYPES.LEARNING_COURSE_ALL:
        return this.validateLearningCourseAll(data);
      default:
        return { isValid: false, errors: [`Unknown endpoint type: ${endpointType}`] };
    }
  }
};
