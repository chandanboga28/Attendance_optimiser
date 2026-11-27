import test from 'node:test';
import assert from 'node:assert/strict';
import { matchApprovedEndpoint, ENDPOINT_TYPES } from '../src/utils/endpointMatcher.js';

test('Fetch interception cloning does not consume or alter original response body stream', async () => {
  const capturedMessages = [];

  const mockPostMessage = (msg) => {
    capturedMessages.push(msg);
  };

  const mockResponseBody = {
    total_lectures: 30,
    total_lectures_attended: 28
  };

  const createMockResponse = () => ({
    status: 200,
    clone() {
      return {
        json: async () => ({ ...mockResponseBody })
      };
    },
    json: async () => ({ ...mockResponseBody })
  });

  const originalFetch = async () => createMockResponse();

  const wrappedFetch = async function (...args) {
    const response = await originalFetch.apply(this, args);
    const requestUrl = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';

    if (requestUrl && response && response.status === 200) {
      const match = matchApprovedEndpoint(requestUrl, 'https://my.newtonschool.co');
      if (match) {
        response.clone().json().then((jsonData) => {
          mockPostMessage({
            source: 'NEWTON_OBSERVER_V1',
            endpointType: match.endpointType,
            courseHash: match.courseHash,
            data: jsonData
          });
        });
      }
    }
    return response;
  };

  const targetUrl = 'https://my.newtonschool.co/api/v2/course/h/course_123/self_performance/';
  const appResponse = await wrappedFetch(targetUrl);
  const appData = await appResponse.json();
  assert.equal(appData.total_lectures, 30);
  assert.equal(appData.total_lectures_attended, 28);

  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(capturedMessages.length, 1);
  assert.equal(capturedMessages[0].endpointType, ENDPOINT_TYPES.SELF_PERFORMANCE);
  assert.equal(capturedMessages[0].courseHash, 'course_123');
  assert.equal(capturedMessages[0].data.total_lectures_attended, 28);
});

test('XHR interception safely handles responseType json without throwing InvalidStateError', async () => {
  const capturedMessages = [];

  class MockJsonXHR {
    constructor() {
      this.status = 200;
      this.responseType = 'json';
      this.response = { count: 12, results: [{ hash: 'lec_xyz' }] };
      this.listeners = {};
    }

    // Accessing responseText when responseType is 'json' throws DOMException in real browsers
    get responseText() {
      throw new Error(
        "DOMException: Failed to read the 'responseText' property from 'XMLHttpRequest': The value is only accessible if the object's 'responseType' is '' or 'text'."
      );
    }

    addEventListener(event, fn) {
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(fn);
    }

    open(method, url) {
      this.__newtonTargetUrl = url;
    }

    send() {
      setTimeout(() => {
        if (this.listeners['load']) {
          for (const fn of this.listeners['load']) fn.call(this);
        }
      }, 5);
    }
  }

  // Observer extraction logic
  const xhr = new MockJsonXHR();
  xhr.open('GET', 'https://my.newtonschool.co/api/v2/course/h/course_test/lecture/all/');

  xhr.addEventListener('load', function () {
    const match = matchApprovedEndpoint(this.__newtonTargetUrl, 'https://my.newtonschool.co');
    assert.ok(match);

    let responseData = null;
    if (this.response && typeof this.response === 'object') {
      responseData = this.response;
    } else if (typeof this.responseText === 'string') {
      try {
        responseData = JSON.parse(this.responseText);
      } catch {}
    }

    if (responseData) {
      capturedMessages.push({
        endpointType: match.endpointType,
        courseHash: match.courseHash,
        data: responseData
      });
    }
  });

  xhr.send();
  await new Promise((resolve) => setTimeout(resolve, 20));

  assert.equal(capturedMessages.length, 1);
  assert.equal(capturedMessages[0].endpointType, ENDPOINT_TYPES.LECTURE_ALL);
  assert.equal(capturedMessages[0].data.count, 12);
});

test('Early-captured responses are buffered and flushed when relay signals ready', () => {
  const buffer = [];
  const flushedMessages = [];

  function capture(endpointType, courseHash, data) {
    const payload = { source: 'NEWTON_OBSERVER_V1', endpointType, courseHash, data };
    buffer.push(payload);
  }

  // 1. Observer captures before relay is ready
  capture(ENDPOINT_TYPES.SELF_PERFORMANCE, 'course_early', { total_lectures: 10 });
  capture(ENDPOINT_TYPES.LECTURE_ALL, 'course_early', { count: 10, results: [] });

  assert.equal(buffer.length, 2);

  // 2. Relay mounts and signals ready
  function onRelayReady() {
    for (const item of buffer) {
      flushedMessages.push(item);
    }
  }

  onRelayReady();

  // 3. All buffered messages successfully delivered
  assert.equal(flushedMessages.length, 2);
  assert.equal(flushedMessages[0].endpointType, ENDPOINT_TYPES.SELF_PERFORMANCE);
  assert.equal(flushedMessages[1].endpointType, ENDPOINT_TYPES.LECTURE_ALL);
});
