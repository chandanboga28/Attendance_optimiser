/**
 * Newton Attendance Optimiser - Storage Service
 */

import { ENDPOINT_TYPES } from '../utils/endpointMatcher.js';
import { THEMES, DEFAULT_THEME, isValidTheme } from '../styles/themeManager.js';

export const STORAGE_KEYS = {
  COURSE_HASH: 'courseHash',
  COURSE_HASH_UPDATED_AT: 'courseHashUpdatedAt',
  LAST_DETECTED_URL: 'lastDetectedUrl',
  ACTIVE_COLLECTION_SESSION: 'active_collection_session',
  SELECTED_THEME: 'selected_theme'
};

export function getCourseDataKey(courseHash) {
  return `course_data_${courseHash}`;
}

export function getSubjectPreferencesKey(courseHash) {
  return `subject_preferences_${courseHash}`;
}

// Per-course write queue to prevent concurrent read-modify-write races
// when multiple API responses or metadata updates arrive simultaneously.
const courseWriteQueues = new Map();

function enqueueCourseWrite(courseHash, task) {
  if (!courseHash) return task();
  const prev = courseWriteQueues.get(courseHash) || Promise.resolve();
  const next = prev.then(
    () => task(),
    () => task()
  );
  const cleanup = next.finally(() => {
    if (courseWriteQueues.get(courseHash) === cleanup) {
      courseWriteQueues.delete(courseHash);
    }
  });
  courseWriteQueues.set(courseHash, cleanup);
  return next;
}

export const storageService = {
  async getCourseContext() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve({ courseHash: null, courseHashUpdatedAt: null, lastDetectedUrl: null });
        return;
      }

      chrome.storage.local.get(
        [
          STORAGE_KEYS.COURSE_HASH,
          STORAGE_KEYS.COURSE_HASH_UPDATED_AT,
          STORAGE_KEYS.LAST_DETECTED_URL
        ],
        (result) => {
          if (chrome.runtime.lastError) {
            resolve({ courseHash: null, courseHashUpdatedAt: null, lastDetectedUrl: null });
            return;
          }

          resolve({
            courseHash: result[STORAGE_KEYS.COURSE_HASH] || null,
            courseHashUpdatedAt: result[STORAGE_KEYS.COURSE_HASH_UPDATED_AT] || null,
            lastDetectedUrl: result[STORAGE_KEYS.LAST_DETECTED_URL] || null
          });
        }
      );
    });
  },

  async setCourseContext(courseHash, url, timestamp = new Date().toISOString()) {
    return new Promise((resolve, reject) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(false);
        return;
      }

      const payload = {
        [STORAGE_KEYS.COURSE_HASH]: courseHash,
        [STORAGE_KEYS.LAST_DETECTED_URL]: url,
        [STORAGE_KEYS.COURSE_HASH_UPDATED_AT]: timestamp
      };

      chrome.storage.local.set(payload, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(true);
        }
      });
    });
  },

  async getCourseAttendanceData(courseHash) {
    return new Promise((resolve) => {
      if (!courseHash || typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(null);
        return;
      }

      const key = getCourseDataKey(courseHash);
      chrome.storage.local.get([key], (result) => {
        const data = result[key] || {
          courseHash,
          selfPerformance: null,
          lectures: {
            records: [],
            count: 0,
            next: null,
            previous: null,
            isComplete: false,
            updatedAt: null
          },
          calendar: {
            records: [],
            count: 0,
            updatedAt: null
          },
          learningCourse: {
            records: [],
            count: 0,
            updatedAt: null
          },
          diagnostics: {
            selfPerformanceCaptured: false,
            lectureAllCaptured: false,
            calendarCaptured: false,
            learningCourseCaptured: false
          },
          collectionMetadata: {
            lastSuccessfulSyncAt: null,
            cooldownUntil: null,
            lastAttemptAt: null,
            status: 'idle',
            failureCount: 0,
            lastFailureReason: null,
            syncedSelfPerformanceTotal: null,
            isCatalogComplete: false
          },
          lastCapturedAt: null
        };
        if (!data.collectionMetadata) {
          data.collectionMetadata = {
            lastSuccessfulSyncAt: null,
            cooldownUntil: null,
            lastAttemptAt: null,
            status: 'idle',
            failureCount: 0,
            lastFailureReason: null,
            syncedSelfPerformanceTotal: null,
            isCatalogComplete: false
          };
        }
        resolve(data);
      });
    });
  },

  async saveCapturedEndpoint(courseHash, endpointType, rawData, timestamp = new Date().toISOString()) {
    return enqueueCourseWrite(courseHash, async () => {
      const existing = (await this.getCourseAttendanceData(courseHash)) || {
        courseHash,
        selfPerformance: null,
        lectures: { records: [], count: 0, next: null, previous: null, isComplete: false, updatedAt: null },
        calendar: { records: [], count: 0, updatedAt: null },
        learningCourse: { records: [], count: 0, updatedAt: null },
        diagnostics: {
          selfPerformanceCaptured: false,
          lectureAllCaptured: false,
          calendarCaptured: false,
          learningCourseCaptured: false
        },
        lastCapturedAt: null
      };

      switch (endpointType) {
        case ENDPOINT_TYPES.SELF_PERFORMANCE: {
          existing.selfPerformance = {
            total_lectures: rawData.total_lectures,
            total_lectures_attended: rawData.total_lectures_attended,
            updatedAt: timestamp
          };
          existing.diagnostics.selfPerformanceCaptured = true;
          break;
        }

        case ENDPOINT_TYPES.LECTURE_ALL: {
          const newResults = Array.isArray(rawData.results) ? rawData.results : [];
          const incomingCount =
            typeof rawData.count === 'number'
              ? rawData.count
              : existing.lectures.count || newResults.length;

          const existingMap = new Map();
          for (const item of existing.lectures.records || []) {
            if (item && item.hash) {
              existingMap.set(item.hash, item);
            }
          }

          const parseBooleanOrNull = (val) => (typeof val === 'boolean' ? val : null);

          for (const item of newResults) {
            if (item && item.hash) {
              const attendedVal = parseBooleanOrNull(
                item.attended !== undefined ? item.attended : item.is_attended
              );
              const waivedVal = parseBooleanOrNull(item.attendance_waived);
              const watchedVal = parseBooleanOrNull(item.watched);

              let courseObj = null;
              if (typeof item.course === 'object' && item.course !== null) {
                courseObj = {
                  hash: item.course.hash || null,
                  short_display_name: item.course.short_display_name || null,
                  title: item.course.title || null
                };
              } else if (typeof item.course === 'string' && item.course) {
                courseObj = {
                  hash: item.course,
                  short_display_name: null,
                  title: null
                };
              } else {
                courseObj = {
                  hash: courseHash,
                  short_display_name: null,
                  title: null
                };
              }

              // Note: If incoming attendance fields are missing or invalid, store null.
              // NEVER default missing attendance to false.
              existingMap.set(item.hash, {
                hash: item.hash,
                title: item.title || null,
                start_timestamp: item.start_timestamp || null,
                end_timestamp: item.end_timestamp || null,
                attended: attendedVal,
                attendance_waived: waivedVal,
                watched: watchedVal,
                is_attended: attendedVal, // Synchronized for backwards compatibility
                attendance_status: item.attendance_status || null,
                course: courseObj
              });
            }
          }

          const mergedRecords = Array.from(existingMap.values());
          const isComplete = incomingCount > 0 ? mergedRecords.length >= incomingCount : false;

          existing.lectures = {
            records: mergedRecords,
            count: incomingCount,
            next: rawData.next || null,
            previous: rawData.previous || null,
            isComplete,
            updatedAt: timestamp
          };
          existing.diagnostics.lectureAllCaptured = true;
          break;
        }

        case ENDPOINT_TYPES.CALENDAR_ENTITY_ALL: {
          const entities = Array.isArray(rawData) ? rawData : [];
          const calendarMap = new Map();
          for (const item of existing.calendar.records || []) {
            if (item && item.hash) calendarMap.set(item.hash, item);
          }
          for (const item of entities) {
            if (item && item.hash) {
              calendarMap.set(item.hash, {
                hash: item.hash,
                title: item.title,
                start_timestamp: item.start_timestamp,
                end_timestamp: item.end_timestamp,
                type: item.type
              });
            }
          }

          const merged = Array.from(calendarMap.values());
          existing.calendar = {
            records: merged,
            count: merged.length,
            updatedAt: timestamp
          };
          existing.diagnostics.calendarCaptured = true;
          break;
        }

        case ENDPOINT_TYPES.LEARNING_COURSE_ALL: {
          const subjects = Array.isArray(rawData) ? rawData : [];
          const subjectMap = new Map();
          for (const item of existing.learningCourse.records || []) {
            if (item && item.hash) subjectMap.set(item.hash, item);
          }
          for (const item of subjects) {
            if (item && item.hash) {
              subjectMap.set(item.hash, {
                hash: item.hash,
                title: item.title,
                short_display_name: item.short_display_name
              });
            }
          }

          const merged = Array.from(subjectMap.values());
          existing.learningCourse = {
            records: merged,
            count: merged.length,
            updatedAt: timestamp
          };
          existing.diagnostics.learningCourseCaptured = true;
          break;
        }

        default:
          break;
      }

      existing.lastCapturedAt = timestamp;

      const key = getCourseDataKey(courseHash);
      return new Promise((resolve, reject) => {
        chrome.storage.local.set({ [key]: existing }, () => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(existing);
          }
        });
      });
    });
  },

  async saveCollectionMetadata(courseHash, metadata) {
    return enqueueCourseWrite(courseHash, async () => {
      const existing = (await this.getCourseAttendanceData(courseHash)) || {
        courseHash,
        selfPerformance: null,
        lectures: { records: [], count: 0, next: null, previous: null, isComplete: false, updatedAt: null },
        calendar: { records: [], count: 0, updatedAt: null },
        learningCourse: { records: [], count: 0, updatedAt: null },
        diagnostics: {
          selfPerformanceCaptured: false,
          lectureAllCaptured: false,
          calendarCaptured: false,
          learningCourseCaptured: false
        },
        collectionMetadata: {
          lastSuccessfulSyncAt: null,
          cooldownUntil: null,
          lastAttemptAt: null,
          status: 'idle',
          failureCount: 0,
          lastFailureReason: null,
          syncedSelfPerformanceTotal: null,
          isCatalogComplete: false
        },
        lastCapturedAt: null
      };

      existing.collectionMetadata = {
        ...(existing.collectionMetadata || {}),
        ...metadata
      };

      const key = getCourseDataKey(courseHash);
      return new Promise((resolve, reject) => {
        if (typeof chrome === 'undefined' || !chrome.storage?.local) {
          resolve(existing);
          return;
        }
        chrome.storage.local.set({ [key]: existing }, () => {
          if (chrome.runtime?.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(existing);
          }
        });
      });
    });
  },

  async getActiveSession() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(null);
        return;
      }
      chrome.storage.local.get([STORAGE_KEYS.ACTIVE_COLLECTION_SESSION], (result) => {
        if (chrome.runtime?.lastError) {
          resolve(null);
        } else {
          resolve(result[STORAGE_KEYS.ACTIVE_COLLECTION_SESSION] || null);
        }
      });
    });
  },

  async setActiveSession(session) {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve();
        return;
      }
      chrome.storage.local.set({ [STORAGE_KEYS.ACTIVE_COLLECTION_SESSION]: session }, () => {
        resolve();
      });
    });
  },

  async clearActiveSession() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve();
        return;
      }
      chrome.storage.local.remove([STORAGE_KEYS.ACTIVE_COLLECTION_SESSION], () => {
        resolve();
      });
    });
  },

  async getSubjectPreferences(courseHash) {
    return new Promise((resolve) => {
      if (!courseHash || typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(null);
        return;
      }
      const key = getSubjectPreferencesKey(courseHash);
      chrome.storage.local.get([key], (result) => {
        if (chrome.runtime?.lastError) {
          resolve(null);
          return;
        }
        resolve(result[key] || null);
      });
    });
  },

  async saveSubjectPreferences(courseHash, preferences) {
    return new Promise((resolve, reject) => {
      if (!courseHash || typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve({ courseHash, preferences, updatedAt: new Date().toISOString() });
        return;
      }
      const key = getSubjectPreferencesKey(courseHash);
      const payload = {
        courseHash,
        preferences: preferences && typeof preferences === 'object' ? preferences : {},
        updatedAt: new Date().toISOString()
      };
      chrome.storage.local.set({ [key]: payload }, () => {
        if (chrome.runtime?.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(payload);
        }
      });
    });
  },

  async resetSubjectPreferences(courseHash) {
    return new Promise((resolve, reject) => {
      if (!courseHash || typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(true);
        return;
      }
      const key = getSubjectPreferencesKey(courseHash);
      chrome.storage.local.remove([key], () => {
        if (chrome.runtime?.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(true);
        }
      });
    });
  },

  async resolveSubjectPreferences(courseHash, availableSubjectHashes = []) {
    const stored = await this.getSubjectPreferences(courseHash);
    const resolved = {};
    const storedMap =
      stored?.preferences && typeof stored.preferences === 'object' ? stored.preferences : {};

    for (const hash of availableSubjectHashes) {
      if (typeof storedMap[hash] === 'boolean') {
        resolved[hash] = storedMap[hash];
      } else {
        // Newly discovered subjects or unconfigured courses default to selected (true)
        resolved[hash] = true;
      }
    }
    return resolved;
  },

  async getTheme() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(DEFAULT_THEME);
        return;
      }
      chrome.storage.local.get([STORAGE_KEYS.SELECTED_THEME], (result) => {
        if (chrome.runtime?.lastError) {
          resolve(DEFAULT_THEME);
          return;
        }
        const storedTheme = result[STORAGE_KEYS.SELECTED_THEME];
        resolve(isValidTheme(storedTheme) ? storedTheme.toLowerCase() : DEFAULT_THEME);
      });
    });
  },

  async setTheme(themeName) {
    const validTheme = isValidTheme(themeName) ? themeName.toLowerCase() : DEFAULT_THEME;
    return new Promise((resolve, reject) => {
      if (typeof chrome === 'undefined' || !chrome.storage?.local) {
        resolve(validTheme);
        return;
      }
      chrome.storage.local.set({ [STORAGE_KEYS.SELECTED_THEME]: validTheme }, () => {
        if (chrome.runtime?.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(validTheme);
        }
      });
    });
  }
};
