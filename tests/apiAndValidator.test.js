import test from 'node:test';
import assert from 'node:assert/strict';
import { validator } from '../src/utils/validator.js';
import { newtonApi } from '../src/services/newtonApi.js';

test('validator.validateSelfPerformance accepts valid schema', () => {
  const validData = {
    total_lectures: 40,
    total_lectures_attended: 35,
    total_assignment_questions: 100,
    total_completed_assignment_questions: 80
  };

  const result = validator.validateSelfPerformance(validData);
  assert.equal(result.isValid, true);
  assert.equal(result.errors.length, 0);
  assert.equal(result.summary.totalLecturesPresent, true);
  assert.equal(result.summary.attendedPresent, true);
});

test('validator.validateSelfPerformance rejects non-object payloads', () => {
  assert.equal(validator.validateSelfPerformance(null).isValid, false);
  assert.equal(validator.validateSelfPerformance([]).isValid, false);
  assert.equal(validator.validateSelfPerformance('string').isValid, false);
});

test('validator.validateSelfPerformance catches missing or negative fields', () => {
  // Missing fields
  const missing = validator.validateSelfPerformance({});
  assert.equal(missing.isValid, false);
  assert.ok(missing.errors.some((e) => e.includes('total_lectures')));

  // Negative values
  const negative = validator.validateSelfPerformance({
    total_lectures: -5,
    total_lectures_attended: 2
  });
  assert.equal(negative.isValid, false);
  assert.ok(negative.errors.some((e) => e.includes('cannot be negative')));

  // Attended exceeds total
  const overflow = validator.validateSelfPerformance({
    total_lectures: 10,
    total_lectures_attended: 15
  });
  assert.equal(overflow.isValid, false);
  assert.ok(overflow.errors.some((e) => e.includes('exceeds')));
});

test('newtonApi.fetchSelfPerformance handles successful response with mock fetch', async () => {
  const mockFetch = async (url, options) => {
    assert.ok(url.includes('/api/v2/course/h/test_hash_123/self_performance/'));
    assert.equal(options.credentials, 'include');
    return {
      ok: true,
      status: 200,
      json: async () => ({
        total_lectures: 50,
        total_lectures_attended: 45
      })
    };
  };

  const result = await newtonApi.fetchSelfPerformance('test_hash_123', mockFetch);
  assert.equal(result.ok, true);
  assert.equal(result.status, 200);
  assert.equal(result.diagnostics.hasExpectedAttendanceFields, true);
});

test('newtonApi.fetchSelfPerformance handles HTTP 401 / 403 gracefully', async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 401,
    statusText: 'Unauthorized'
  });

  const result = await newtonApi.fetchSelfPerformance('test_hash_123', mockFetch);
  assert.equal(result.ok, false);
  assert.equal(result.status, 401);
  assert.equal(result.diagnostics.authCategory, 'unauthorized_or_forbidden');
});

test('newtonApi.fetchSelfPerformance handles network errors safely', async () => {
  const mockFetch = async () => {
    throw new Error('Failed to fetch');
  };

  const result = await newtonApi.fetchSelfPerformance('test_hash_123', mockFetch);
  assert.equal(result.ok, false);
  assert.equal(result.status, 0);
  assert.equal(result.diagnostics.networkError, true);
});

test('newtonApi.fetchSelfPerformance handles invalid JSON response', async () => {
  const mockFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => {
      throw new Error('Unexpected token < in JSON');
    }
  });

  const result = await newtonApi.fetchSelfPerformance('test_hash_123', mockFetch);
  assert.equal(result.ok, false);
  assert.equal(result.diagnostics.parseError, true);
});
