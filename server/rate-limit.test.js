import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from './rate-limit.js';

function response() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    set(name, value) { this.headers[name] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

test('allows requests up to the configured limit and rejects the next request', () => {
  let now = 1000, nextCalls = 0;
  const limit = createRateLimiter({windowMs: 60_000, max: 2, now: () => now});
  for (let i = 0; i < 2; i++) { const res = response(); limit({ip:'1.2.3.4'}, res, () => nextCalls++); assert.equal(res.statusCode, 200); }
  const res = response();
  limit({ip:'1.2.3.4'}, res, () => nextCalls++);
  assert.equal(res.statusCode, 429);
  assert.equal(res.headers['Retry-After'], '60');
  assert.equal(nextCalls, 2);
});

test('isolates clients and resets a bucket after its window expires', () => {
  let now = 500, calls = 0;
  const limit = createRateLimiter({windowMs: 1000, max: 1, now: () => now});
  let res = response(); limit({ip:'client-a'}, res, () => calls++);
  res = response(); limit({ip:'client-b'}, res, () => calls++);
  assert.equal(res.statusCode, 200);
  res = response(); limit({ip:'client-a'}, res, () => calls++);
  assert.equal(res.statusCode, 429);
  now = 1500;
  res = response(); limit({ip:'client-a'}, res, () => calls++);
  assert.equal(res.statusCode, 200);
  assert.equal(calls, 3);
});

test('rejects invalid limiter configuration', () => {
  assert.throws(() => createRateLimiter({windowMs:0,max:1}), TypeError);
  assert.throws(() => createRateLimiter({windowMs:1000,max:0}), TypeError);
});
