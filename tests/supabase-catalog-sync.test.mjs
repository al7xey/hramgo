import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readAll } from '../scripts/lib/supabase.mjs';

function fixture(responses) {
  const calls = [];
  const delays = [];
  const client = createClient('https://catalog.example', 'test-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input) => {
        const url = new URL(input);
        calls.push(url.searchParams.get('offset'));
        const response = responses.shift();
        if (!response) throw new Error('Unexpected request');
        if (response instanceof Error) throw response;
        return response;
      }
    }
  });
  return {
    calls, delays,
    read: () => readAll(client, 'temples', 'id', q => q.eq('status', 'PUBLISHED'),
      { wait: async delay => { delays.push(delay); } })
  };
}

test('retries the same page and appends it only once', async () => {
  const first = Array.from({ length: 500 }, (_, id) => ({ id }));
  const f = fixture([Response.json(first), new Response('unavailable', { status: 503 }),
    Response.json([{ id: 500 }])]);
  assert.deepEqual(await f.read(), [...first, { id: 500 }]);
  assert.deepEqual(f.calls, ['0', '500', '500']);
  assert.deepEqual(f.delays, [1000]);
});

test('reports a persistent 503 after three attempts without leaking the response', async () => {
  const f = fixture(Array.from({ length: 3 }, () =>
    new Response('private response body', { status: 503 })));
  await assert.rejects(f.read(), error =>
    /HTTP 503.*attempt 3\/3/.test(error.message) && !error.message.includes('private response body'));
  assert.equal(f.calls.length, 3);
  assert.deepEqual(f.delays, [1000, 2000]);
});

test('does not retry HTTP authorization errors or an unknown DNS name', async () => {
  const unauthorized = fixture([Response.json({ code: 'PGRST301', message: 'invalid' }, { status: 401 })]);
  await assert.rejects(unauthorized.read(), /HTTP 401.*PGRST301/);
  assert.equal(unauthorized.calls.length, 1);
  const dns = fixture([new TypeError('fetch failed', { cause: Object.assign(new Error('private hostname'), { code: 'ENOTFOUND' }) })]);
  await assert.rejects(dns.read(), error => /ENOTFOUND/.test(error.message) && !error.message.includes('private hostname'));
  assert.equal(dns.calls.length, 1);
});
