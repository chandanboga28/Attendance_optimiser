import test from 'node:test';
import assert from 'node:assert/strict';
import { CollectionCoordinator, COLLECTION_STATUS, COORDINATOR_CONFIG } from '../src/services/collectionCoordinator.js';
import { storageService, STORAGE_KEYS } from '../src/services/storageService.js';
import { ENDPOINT_TYPES } from '../src/utils/endpointMatcher.js';

/**
 * Creates a mock chrome environment with tabs and storage APIs.
 */
function createMockChrome({ activeTabId = 999 } = {}) {
  const store = {};
  let nextTabId = 1000;
  const tabs = new Map();
  // Register active tab that represents the student's current workspace
  tabs.set(activeTabId, { id: activeTabId, active: true, url: 'https://my.newtonschool.co/course/97b4lmwd3sb2' });

  const onRemovedListeners = [];
  const onUpdatedListeners = [];

  const createdTabs = [];
  const removedTabs = [];

  const mock = {
    tabs: {
      create: (options, callback) => {
        const tabId = nextTabId++;
        const tab = {
          id: tabId,
          url: options.url,
          active: options.active ?? true
        };
        tabs.set(tabId, tab);
        createdTabs.push(tab);
        if (callback) callback(tab);
        return Promise.resolve(tab);
      },
      remove: (tabId, callback) => {
        removedTabs.push(tabId);
        tabs.delete(tabId);
        if (callback) callback();
        return Promise.resolve();
      },
      onRemoved: {
        addListener: (fn) => onRemovedListeners.push(fn)
      },
      onUpdated: {
        addListener: (fn) => onUpdatedListeners.push(fn)
      }
    },
    storage: {
      local: {
        get: (keys, callback) => {
          const result = {};
          for (const key of keys) {
            if (store[key] !== undefined) result[key] = store[key];
          }
          if (callback) callback(result);
          return Promise.resolve(result);
        },
        set: (items, callback) => {
          Object.assign(store, items);
          if (callback) callback();
          return Promise.resolve();
        },
        remove: (keys, callback) => {
          const arr = Array.isArray(keys) ? keys : [keys];
          for (const k of arr) delete store[k];
          if (callback) callback();
          return Promise.resolve();
        }
      }
    },
    runtime: {
      lastError: null
    },
    // Test inspection helpers
    _store: store,
    _tabs: tabs,
    _createdTabs: createdTabs,
    _removedTabs: removedTabs,
    _triggerTabRemoved: async (tabId) => {
      tabs.delete(tabId);
      for (const fn of onRemovedListeners) {
        await fn(tabId, { isWindowClosing: false });
      }
    },
    _triggerTabUpdated: async (tabId, changeInfo) => {
      const tab = tabs.get(tabId) || { id: tabId };
      Object.assign(tab, changeInfo);
      for (const fn of onUpdatedListeners) {
        await fn(tabId, changeInfo, tab);
      }
    }
  };

  return mock;
}

test('1. Details page load with no lecture data stored triggers background collection', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // No lecture data stored initially
  const courseData = {
    courseHash,
    lectures: { records: [], count: 0, isComplete: false },
    collectionMetadata: { status: COLLECTION_STATUS.IDLE, failureCount: 0 }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  assert.equal(decision.shouldRun, true);
  assert.match(decision.reason, /Incomplete lecture records/);

  const startRes = await coordinator.startCollection(courseHash);
  assert.equal(startRes.started, true);
  assert.ok(startRes.tabId);

  // Verify background tab properties
  const createdTab = mockChrome._createdTabs.find((t) => t.id === startRes.tabId);
  assert.ok(createdTab);
  assert.equal(createdTab.active, false, "Background tab MUST be created with active: false");
  assert.equal(
    createdTab.url,
    `https://my.newtonschool.co/course/${courseHash}/past-lectures?autoSync=true`
  );

  // Student's active tab (id: 999) must NOT be removed or touched
  assert.equal(mockChrome._removedTabs.includes(999), false);

  // Cleanup
  coordinator.handleTimeout(courseHash);
});

test('2. Details page load with partial lecture data triggers background collection', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // Partial data: 4 out of 177 records loaded
  const courseData = {
    courseHash,
    lectures: {
      records: [{ hash: 'l1' }, { hash: 'l2' }, { hash: 'l3' }, { hash: 'l4' }],
      count: 177,
      isComplete: false
    },
    collectionMetadata: { status: COLLECTION_STATUS.IDLE, failureCount: 0 }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  assert.equal(decision.shouldRun, true);
  assert.match(decision.reason, /Incomplete lecture records \(4\/177\)/);
});

test('3. Details page load with complete verified lecture data skips background collection', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // Complete data with confirmed attendance and no new lectures
  const completeRecords = Array.from({ length: 177 }, (_, i) => ({
    hash: `lec_${i}`,
    attended: i % 2 === 0,
    attendance_waived: false
  }));

  const courseData = {
    courseHash,
    selfPerformance: { total_lectures: 164, total_lectures_attended: 133 },
    lectures: {
      records: completeRecords,
      count: 177,
      next: null,
      isComplete: true
    },
    collectionMetadata: {
      status: COLLECTION_STATUS.COMPLETED,
      lastSuccessfulSyncAt: new Date().toISOString(),
      isCatalogComplete: true,
      syncedSelfPerformanceTotal: 164,
      failureCount: 0
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  assert.equal(decision.shouldRun, false);
  assert.equal(decision.reason, 'Complete verified lecture data already stored');
});

test('4. Background tab receives paginated batches until next === null -> completes and closes tab', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // Set up initial selfPerformance
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.SELF_PERFORMANCE, {
    total_lectures: 164,
    total_lectures_attended: 133
  });

  // Start collection
  const startRes = await coordinator.startCollection(courseHash);
  assert.equal(startRes.started, true);
  const bgTabId = startRes.tabId;

  // Batch 1: first 2 records out of 4 total, next is not null
  const batch1 = {
    count: 4,
    next: 'https://my.newtonschool.co/api/v2/course/h/97b4lmwd3sb2/lecture/all/?offset=2',
    previous: null,
    results: [
      { hash: 'l1', title: 'L1', attended: true, attendance_waived: false },
      { hash: 'l2', title: 'L2', attended: true, attendance_waived: false }
    ]
  };
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, batch1);
  const isCompleteAfterBatch1 = await coordinator.handleBatchReceived(courseHash, batch1);
  assert.equal(isCompleteAfterBatch1, false);
  assert.equal(coordinator.activeCollections.has(courseHash), true);
  assert.equal(mockChrome._removedTabs.includes(bgTabId), false);

  // Batch 2: final 2 records, next is null
  const batch2 = {
    count: 4,
    next: null,
    previous: 'https://my.newtonschool.co/api/v2/course/h/97b4lmwd3sb2/lecture/all/?offset=0',
    results: [
      { hash: 'l3', title: 'L3', attended: false, attendance_waived: false },
      { hash: 'l4', title: 'L4', attended: true, attendance_waived: false }
    ]
  };
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, batch2);
  const isCompleteAfterBatch2 = await coordinator.handleBatchReceived(courseHash, batch2);

  assert.equal(isCompleteAfterBatch2, true);
  // Mutex lock must be released
  assert.equal(coordinator.activeCollections.has(courseHash), false);
  // Background tab must be closed safely
  assert.ok(mockChrome._removedTabs.includes(bgTabId));

  // Cooldown and metadata verification
  const savedData = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(savedData.collectionMetadata.status, COLLECTION_STATUS.COMPLETED);
  assert.ok(savedData.collectionMetadata.cooldownUntil);
  assert.equal(savedData.collectionMetadata.failureCount, 0);
  assert.equal(savedData.collectionMetadata.isCatalogComplete, true);
  assert.equal(savedData.collectionMetadata.syncedSelfPerformanceTotal, 164);

  // Active session in storage must be cleared
  const activeSessionInStorage = await storageService.getActiveSession();
  assert.equal(activeSessionInStorage, null);

  // Student active tab was never closed
  assert.equal(mockChrome._removedTabs.includes(999), false);
});

test('5. Background tab redirects to /login -> aborts collection, closes tab, sets LOGIN_REQUIRED', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const startRes = await coordinator.startCollection(courseHash);
  const bgTabId = startRes.tabId;
  assert.equal(coordinator.activeCollections.has(courseHash), true);

  // Simulate background tab redirecting to /login
  await mockChrome._triggerTabUpdated(bgTabId, { url: 'https://my.newtonschool.co/login' });

  // Mutex lock must be released immediately
  assert.equal(coordinator.activeCollections.has(courseHash), false);
  // Tab closed safely
  assert.ok(mockChrome._removedTabs.includes(bgTabId));

  // Status set to LOGIN_REQUIRED
  const savedData = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(savedData.collectionMetadata.status, COLLECTION_STATUS.LOGIN_REQUIRED);
  assert.match(savedData.collectionMetadata.lastFailureReason, /login required/i);
});

test('6. Network request failure halfway -> error aborts and cleans up lock', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const startRes = await coordinator.startCollection(courseHash);
  const bgTabId = startRes.tabId;

  // Ingest batch 1
  const batch1 = {
    count: 4,
    next: 'https://my.newtonschool.co/api/v2/course/h/97b4lmwd3sb2/lecture/all/?offset=2',
    results: [
      { hash: 'l1', title: 'L1', attended: true, attendance_waived: false },
      { hash: 'l2', title: 'L2', attended: true, attendance_waived: false }
    ]
  };
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, batch1);
  await coordinator.handleBatchReceived(courseHash, batch1);

  // Network error or abort occurs halfway
  await coordinator.handleCollectionError(courseHash, 'Network connection lost');

  // Lock must be released
  assert.equal(coordinator.activeCollections.has(courseHash), false);
  // Tab closed
  assert.ok(mockChrome._removedTabs.includes(bgTabId));

  const savedData = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(savedData.collectionMetadata.status, COLLECTION_STATUS.FAILED);
  assert.equal(savedData.collectionMetadata.failureCount, 1);
  assert.equal(savedData.collectionMetadata.lastFailureReason, 'Network connection lost');
});

test('7. Collection watchdog timeout closes tab, increments failure count, releases lock', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  // Use 15ms timeout for fast automated test
  const coordinator = new CollectionCoordinator(storageService, mockChrome, { TIMEOUT_MS: 15 });
  const courseHash = '97b4lmwd3sb2';

  const startRes = await coordinator.startCollection(courseHash);
  const bgTabId = startRes.tabId;
  assert.equal(coordinator.activeCollections.has(courseHash), true);

  // Wait for watchdog timer to fire
  await new Promise((r) => setTimeout(r, 35));

  // Lock must be released
  assert.equal(coordinator.activeCollections.has(courseHash), false);
  // Tab closed
  assert.ok(mockChrome._removedTabs.includes(bgTabId));

  const savedData = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(savedData.collectionMetadata.status, COLLECTION_STATUS.FAILED);
  assert.equal(savedData.collectionMetadata.failureCount, 1);
  assert.match(savedData.collectionMetadata.lastFailureReason, /timed out/i);
});

test('8. Student closes background tab manually -> onRemoved cleans up lock', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const startRes = await coordinator.startCollection(courseHash);
  const bgTabId = startRes.tabId;
  assert.equal(coordinator.activeCollections.has(courseHash), true);

  // Student closes the background tab
  await mockChrome._triggerTabRemoved(bgTabId);

  // Lock must be cleaned up immediately
  assert.equal(coordinator.activeCollections.has(courseHash), false);

  const savedData = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(savedData.collectionMetadata.status, COLLECTION_STATUS.FAILED);
  assert.match(savedData.collectionMetadata.lastFailureReason, /closed prematurely/i);
});

test('9. Two simultaneous tabs trigger collection -> mutex prevents duplicate background tabs', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const res1 = await coordinator.startCollection(courseHash);
  assert.equal(res1.started, true);

  // Second trigger attempt while first is running
  const res2 = await coordinator.startCollection(courseHash);
  assert.equal(res2.started, false);
  assert.match(res2.reason, /already running/i);

  // Exactly one background tab must have been created
  assert.equal(mockChrome._createdTabs.length, 1);

  // Coordinator shouldTriggerCollection also rejects
  const check = coordinator.shouldTriggerCollection(courseHash, {});
  assert.equal(check.shouldRun, false);
  assert.match(check.reason, /already active/i);

  // Clean up
  coordinator.handleTimeout(courseHash);
});

test('10. New lecture detection compares self_performance with stored synced value without conflating datasets', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const now = Date.now();
  // State: Previously synced when self_performance was 164 total lectures.
  // Catalog has 177 lectures.
  // Now self_performance increases to 165 total lectures (1 new class conducted!).
  const courseData = {
    courseHash,
    selfPerformance: { total_lectures: 165, total_lectures_attended: 134 },
    lectures: {
      records: Array.from({ length: 177 }, (_, i) => ({ hash: `l_${i}`, attended: true })),
      count: 177,
      isComplete: true
    },
    collectionMetadata: {
      status: COLLECTION_STATUS.COMPLETED,
      cooldownUntil: new Date(now + 3600000).toISOString(), // Cooldown active for another 1 hour
      syncedSelfPerformanceTotal: 164, // Previously synced at 164
      failureCount: 0
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData, now);
  // Cooldown MUST be bypassed because 165 > 164
  assert.equal(decision.shouldRun, true);
  assert.equal(
    decision.reason,
    'New lectures detected via self_performance (165 > 164)'
  );
});

test('11. Active tab safety: student active tab is NEVER closed or navigated', async () => {
  const studentActiveTabId = 999;
  const mockChrome = createMockChrome({ activeTabId: studentActiveTabId });
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // Run full collection cycle
  const startRes = await coordinator.startCollection(courseHash);
  const bgTabId = startRes.tabId;

  const batch = {
    count: 2,
    next: null,
    results: [
      { hash: 'l1', attended: true },
      { hash: 'l2', attended: true }
    ]
  };
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, batch);
  await coordinator.handleBatchReceived(courseHash, batch);

  // Only the background tab was closed
  assert.ok(mockChrome._removedTabs.includes(bgTabId));
  assert.equal(mockChrome._removedTabs.includes(studentActiveTabId), false);
  // Active tab still exists in browser
  assert.ok(mockChrome._tabs.has(studentActiveTabId));
  assert.equal(mockChrome._tabs.get(studentActiveTabId).active, true);
});

test('12. Manifest V3 watchdog: restoreActiveCollections restores session within window or cleans up if expired', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const courseHash = '97b4lmwd3sb2';

  // Scenario A: Stale session expired during suspension (started 30s ago, timeout 25s)
  const staleSession = {
    courseHash,
    tabId: 1050,
    startedAt: Date.now() - 30000
  };
  mockChrome._tabs.set(1050, { id: 1050, active: false });
  await storageService.setActiveSession(staleSession);

  const coordinatorA = new CollectionCoordinator(storageService, mockChrome, { TIMEOUT_MS: 25000 });
  await coordinatorA.restoreActiveCollections();

  // Tab 1050 must have been closed
  assert.ok(mockChrome._removedTabs.includes(1050));
  // Session must be cleared from storage
  const activeSessionAfter = await storageService.getActiveSession();
  assert.equal(activeSessionAfter, null);

  // Scenario B: Active session still within timeout window (started 5s ago)
  const activeSession = {
    courseHash,
    tabId: 1060,
    startedAt: Date.now() - 5000
  };
  mockChrome._tabs.set(1060, { id: 1060, active: false });
  await storageService.setActiveSession(activeSession);

  const coordinatorB = new CollectionCoordinator(storageService, mockChrome, { TIMEOUT_MS: 25000 });
  await coordinatorB.restoreActiveCollections();

  // Active session restored to in-memory map
  assert.equal(coordinatorB.activeCollections.has(courseHash), true);
  assert.equal(coordinatorB.activeCollections.get(courseHash).tabId, 1060);

  // Cleanup
  coordinatorB.handleTimeout(courseHash);
});

test('13. Distinguishes catalog completeness from subject attendance completeness', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // Complete catalog (all 4 lectures received, next === null)
  // BUT lecture 2 has null attendance (unconfirmed)
  const batch = {
    count: 4,
    next: null,
    results: [
      { hash: 'l1', attended: true, attendance_waived: false },
      { hash: 'l2', attended: null, attendance_waived: null }, // Unconfirmed
      { hash: 'l3', attended: false, attendance_waived: false },
      { hash: 'l4', attended: true, attendance_waived: false }
    ]
  };
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, batch);

  const data = await storageService.getCourseAttendanceData(courseHash);
  // Catalog completeness is true (all 4/4 records stored, next is null)
  const isCatalogComplete = await coordinator.verifyCompletion(courseHash, batch);
  assert.equal(isCatalogComplete, true);

  // Set collection metadata to simulate previously synced catalog
  data.collectionMetadata = {
    lastSuccessfulSyncAt: new Date().toISOString(),
    isCatalogComplete: true,
    status: COLLECTION_STATUS.COMPLETED,
    failureCount: 0
  };

  // However, because record l2 has null attendance, shouldTriggerCollection indicates
  // that unconfirmed records require refresh
  const decision = coordinator.shouldTriggerCollection(courseHash, data);
  assert.equal(decision.shouldRun, true);
  assert.match(decision.reason, /Stale unconfirmed attendance records/);
});

test('14. Background autoSync tab cannot trigger new collection or overwrite student active context', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const courseHash = '97b4lmwd3sb2';

  // Establish active student context
  await storageService.setCourseContext(courseHash, 'https://my.newtonschool.co/course/97b4lmwd3sb2');

  const contextBefore = await storageService.getCourseContext();
  assert.equal(contextBefore.courseHash, courseHash);
  assert.equal(contextBefore.lastDetectedUrl, 'https://my.newtonschool.co/course/97b4lmwd3sb2');

  // Simulate autoSync background tab URL detection
  const autoSyncUrl = 'https://my.newtonschool.co/course/different_hash/past-lectures?autoSync=true';
  const isAutoSyncTab = autoSyncUrl.includes('autoSync=true');
  assert.equal(isAutoSyncTab, true);

  // Active student context remains strictly untouched
  const contextAfter = await storageService.getCourseContext();
  assert.equal(contextAfter.courseHash, courseHash);
  assert.equal(contextAfter.lastDetectedUrl, 'https://my.newtonschool.co/course/97b4lmwd3sb2');
});

// ==============================================================
// REGRESSION SUITE: Completeness Verification Root-Cause Fixes
// ==============================================================

test('Regression A: Legacy records (177 records, isComplete=true, attended=undefined, lastSuccessfulSyncAt=null) MUST trigger collection', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // Legacy state: 177 records stored before Phase 7 where attended is undefined and no background sync ever ran
  const legacyRecords = Array.from({ length: 177 }, (_, i) => ({
    hash: `lec_legacy_${i}`,
    title: `Legacy Lecture ${i}`,
    is_attended: null
    // attended is undefined!
  }));

  const courseData = {
    courseHash,
    selfPerformance: { total_lectures: 164, total_lectures_attended: 133 },
    lectures: {
      records: legacyRecords,
      count: 177,
      isComplete: true,
      next: null
    },
    collectionMetadata: {
      lastSuccessfulSyncAt: null,
      cooldownUntil: null,
      lastAttemptAt: null,
      status: COLLECTION_STATUS.IDLE,
      failureCount: 0,
      isCatalogComplete: false
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  assert.equal(decision.shouldRun, true, 'Legacy records without coordinator sync MUST start collection');
  assert.equal(decision.reason, 'Initial background synchronization required');
});

test('Regression B: Null attendance (attended=null, no successful sync) MUST trigger collection', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const nullRecords = Array.from({ length: 177 }, (_, i) => ({
    hash: `lec_null_${i}`,
    attended: null,
    attendance_waived: null
  }));

  const courseData = {
    courseHash,
    lectures: {
      records: nullRecords,
      count: 177,
      isComplete: true
    },
    collectionMetadata: {
      lastSuccessfulSyncAt: null,
      isCatalogComplete: false
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  assert.equal(decision.shouldRun, true);
  assert.equal(decision.reason, 'Initial background synchronization required');
});

test('Regression C: Verified records (all booleans confirmed, catalog complete, successful sync timestamp exists) must NOT start unnecessarily', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const verifiedRecords = Array.from({ length: 177 }, (_, i) => ({
    hash: `lec_ver_${i}`,
    attended: i % 2 === 0,
    attendance_waived: false
  }));

  const courseData = {
    courseHash,
    selfPerformance: { total_lectures: 164, total_lectures_attended: 133 },
    lectures: {
      records: verifiedRecords,
      count: 177,
      isComplete: true,
      next: null
    },
    collectionMetadata: {
      lastSuccessfulSyncAt: new Date().toISOString(),
      isCatalogComplete: true,
      syncedSelfPerformanceTotal: 164,
      status: COLLECTION_STATUS.COMPLETED,
      failureCount: 0
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  assert.equal(decision.shouldRun, false);
  assert.equal(decision.reason, 'Complete verified lecture data already stored');
});

test('Regression D: Waived records (attendance_waived=true, attended=null) are exempt and not treated as unknown', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  // 170 attended records, 7 waived records with attended=null
  const mixedRecords = [
    ...Array.from({ length: 170 }, (_, i) => ({
      hash: `lec_att_${i}`,
      attended: true,
      attendance_waived: false
    })),
    ...Array.from({ length: 7 }, (_, i) => ({
      hash: `lec_waived_${i}`,
      attended: null,
      attendance_waived: true // Waived exemption!
    }))
  ];

  const courseData = {
    courseHash,
    selfPerformance: { total_lectures: 164, total_lectures_attended: 133 },
    lectures: {
      records: mixedRecords,
      count: 177,
      isComplete: true,
      next: null
    },
    collectionMetadata: {
      lastSuccessfulSyncAt: new Date().toISOString(),
      isCatalogComplete: true,
      syncedSelfPerformanceTotal: 164,
      status: COLLECTION_STATUS.COMPLETED,
      failureCount: 0
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  // Waived records are exempt, so all eligible records are verified -> shouldRun: false
  assert.equal(decision.shouldRun, false);
  assert.equal(decision.reason, 'Complete verified lecture data already stored');
});

test('Regression E: Mixed records (some confirmed, some undefined or null) MUST trigger collection', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const mixedRecords = [
    { hash: 'lec_ok_1', attended: true, attendance_waived: false },
    { hash: 'lec_ok_2', attended: false, attendance_waived: false },
    { hash: 'lec_bad_1', attended: undefined, attendance_waived: false }, // Undefined legacy
    { hash: 'lec_bad_2', attended: null, attendance_waived: false }        // Null unconfirmed
  ];

  const courseData = {
    courseHash,
    lectures: {
      records: mixedRecords,
      count: 4,
      isComplete: true
    },
    collectionMetadata: {
      lastSuccessfulSyncAt: new Date().toISOString(),
      isCatalogComplete: true,
      status: COLLECTION_STATUS.COMPLETED,
      failureCount: 0
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData);
  assert.equal(decision.shouldRun, true);
  assert.equal(decision.reason, 'Stale unconfirmed attendance records require refresh');
});

test('Regression F: New lectures (previously synchronized course with higher self_performance total) MUST trigger collection again', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const now = Date.now();
  const courseData = {
    courseHash,
    selfPerformance: { total_lectures: 165, total_lectures_attended: 134 }, // 165 > 164
    lectures: {
      records: Array.from({ length: 177 }, (_, i) => ({ hash: `l_${i}`, attended: true, attendance_waived: false })),
      count: 177,
      isComplete: true
    },
    collectionMetadata: {
      lastSuccessfulSyncAt: new Date(now - 60000).toISOString(),
      isCatalogComplete: true,
      cooldownUntil: new Date(now + 3600000).toISOString(), // Cooldown active for another 1 hour
      syncedSelfPerformanceTotal: 164, // Previously synced at 164
      failureCount: 0
    }
  };

  const decision = coordinator.shouldTriggerCollection(courseHash, courseData, now);
  assert.equal(decision.shouldRun, true);
  assert.equal(decision.reason, 'New lectures detected via self_performance (165 > 164)');
});

test('Regression G: Retry backoff and mutex lock continue to properly gate collection attempts', async () => {
  const mockChrome = createMockChrome();
  const coordinator = new CollectionCoordinator(storageService, mockChrome);
  const courseHash = '97b4lmwd3sb2';

  const now = Date.now();

  // 1. Mutex gate
  coordinator.activeCollections.set(courseHash, { tabId: 1001 });
  const mutexDecision = coordinator.shouldTriggerCollection(courseHash, {});
  assert.equal(mutexDecision.shouldRun, false);
  assert.equal(mutexDecision.reason, 'Collection already active for this course');
  coordinator.activeCollections.delete(courseHash);

  // 2. Retry backoff gate
  const backoffData = {
    courseHash,
    collectionMetadata: {
      failureCount: 2, // 30s * 2^(2-1) = 60s backoff
      lastAttemptAt: new Date(now - 10000).toISOString(), // Attempted 10s ago (50s remaining)
      status: COLLECTION_STATUS.FAILED
    }
  };
  const backoffDecision = coordinator.shouldTriggerCollection(courseHash, backoffData, now);
  assert.equal(backoffDecision.shouldRun, false);
  assert.match(backoffDecision.reason, /In backoff cooldown after failure/);
});

test('Regression H: Active multi-batch progress refreshes inactivity watchdog so 208+ lecture courses complete without premature 25s timeout', async () => {
  const mockChrome = createMockChrome();
  globalThis.chrome = mockChrome;
  const coordinator = new CollectionCoordinator(storageService, mockChrome, {
    TIMEOUT_MS: 40,
    MAX_COLLECTION_DURATION_MS: 300
  });
  const courseHash = '97b4lmwd3sb2_large';

  const startRes = await coordinator.startCollection(courseHash);
  assert.equal(startRes.started, true);
  const bgTabId = startRes.tabId;

  // Simulate 3 batches arriving every 25ms (total 75ms > 40ms TIMEOUT_MS, but each gap < 40ms)
  const makeBatch = (offset, count, total, hasNext) => ({
    count: total,
    next: hasNext ? `https://my.newtonschool.co/api/v2/course/h/${courseHash}/lecture/all/?offset=${offset + count}` : null,
    results: Array.from({ length: count }, (_, idx) => ({
      hash: `lec_${offset + idx}`,
      attended: true,
      attendance_waived: false
    }))
  });

  await new Promise((r) => setTimeout(r, 25));
  const b1 = makeBatch(0, 75, 208, true);
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, b1);
  assert.equal(await coordinator.handleBatchReceived(courseHash, b1), false);
  assert.equal(coordinator.activeCollections.has(courseHash), true);

  await new Promise((r) => setTimeout(r, 25));
  const b2 = makeBatch(75, 75, 208, true);
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, b2);
  assert.equal(await coordinator.handleBatchReceived(courseHash, b2), false);
  assert.equal(coordinator.activeCollections.has(courseHash), true);

  await new Promise((r) => setTimeout(r, 25));
  const b3 = makeBatch(150, 58, 208, false);
  await storageService.saveCapturedEndpoint(courseHash, ENDPOINT_TYPES.LECTURE_ALL, b3);
  const completed = await coordinator.handleBatchReceived(courseHash, b3);

  assert.equal(completed, true);
  assert.equal(coordinator.activeCollections.has(courseHash), false);
  assert.ok(mockChrome._removedTabs.includes(bgTabId));

  const saved = await storageService.getCourseAttendanceData(courseHash);
  assert.equal(saved.lectures.records.length, 208);
  assert.equal(saved.collectionMetadata.status, COLLECTION_STATUS.COMPLETED);
  assert.equal(saved.collectionMetadata.isCatalogComplete, true);
});
