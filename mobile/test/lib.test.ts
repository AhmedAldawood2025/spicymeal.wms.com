// Runs with Node's own test runner: npm test (no phone needed). Covers the parts that decide what the driver sees.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyPending, enqueue, flush, type QueuedAction, type Store } from '../src/lib/queue.ts';
import { translate } from '../src/lib/i18n.ts';
import { fmtDate } from '../src/lib/format.ts';

const memStore = (list: QueuedAction[] = []): Store & { list: QueuedAction[] } => {
  const s = { list, async get() { return s.list; }, async set(l: QueuedAction[]) { s.list = l; } };
  return s;
};
const err = (status: number, message = 'x') => Object.assign(new Error(message), { status });

test('queue: actions wait in order and are sent oldest first', async () => {
  const store = memStore();
  await enqueue(store, { method: 'POST', path: '/api/driver/pickup', body: { source: 1, date: '2026-12-19' }, label: 'Loaded' });
  await enqueue(store, { method: 'POST', path: '/api/driver/orders/7/delivered', body: {}, label: 'Delivered' });
  const seen: string[] = [];
  const r = await flush(store, async (a) => { seen.push(a.path); });
  assert.deepEqual(seen, ['/api/driver/pickup', '/api/driver/orders/7/delivered']);
  assert.equal(r.sent.length, 2);
  assert.equal(store.list.length, 0);
});

test('queue: still offline keeps that action and everything after it', async () => {
  const store = memStore();
  await enqueue(store, { method: 'POST', path: '/a', body: {}, label: 'a' });
  await enqueue(store, { method: 'POST', path: '/b', body: {}, label: 'b' });
  const r = await flush(store, async () => { throw err(0); });
  assert.equal(r.left, 2);
  assert.deepEqual(store.list.map((a) => a.path), ['/a', '/b']);
  const r2 = await flush(store, async (a) => { if (a.path === '/b') throw err(503); });
  assert.equal(r2.sent.length, 1);
  assert.deepEqual(store.list.map((a) => a.path), ['/b'], 'a server error is tried again later');
});

test('queue: a resend the server already has (409) counts as sent; other refusals are reported and dropped', async () => {
  const store = memStore();
  await enqueue(store, { method: 'POST', path: '/api/driver/orders/7/delivered', body: {}, label: 'Delivered' });
  await enqueue(store, { method: 'POST', path: '/api/driver/tasks/3/done', body: {}, label: 'Task' });
  const r = await flush(store, async (a) => {
    if (a.path.includes('delivered')) throw err(409, 'Already marked delivered');
    throw err(404, 'Task not found');
  });
  assert.equal(r.sent.length, 1);
  assert.equal(r.refused.length, 1);
  assert.equal(r.refused[0].message, 'Task not found');
  assert.equal(store.list.length, 0);
});

test('waiting actions are shown as already done on the saved route', () => {
  const route = {
    pickups: [{ warehouse_id: 1, order_date: '2026-12-19', order_ids: [7, 8] }],
    stops: [
      { id: 7, stage: 'TO_LOAD', delivered_at: null, warehouse_id: 1, order_date: '2026-12-19' },
      { id: 8, stage: 'TO_LOAD', delivered_at: null, warehouse_id: 1, order_date: '2026-12-19' },
      { id: 9, stage: 'TO_LOAD', delivered_at: null, warehouse_id: 2, order_date: '2026-12-19' },
    ],
  };
  const at = '2026-12-19T09:30:00.000Z';
  const r = applyPending(route, [
    { id: '1', method: 'POST', path: '/api/driver/pickup', body: { source: 1, date: '2026-12-19' }, label: '', at },
    { id: '2', method: 'POST', path: '/api/driver/orders/7/delivered', body: {}, label: '', at },
  ]);
  assert.equal(r.pickups.length, 0);
  assert.deepEqual(r.stops.map((s) => s.stage), ['DELIVERED', 'ON_THE_WAY', 'TO_LOAD']);
  assert.equal(r.stops[0].delivered_at, at);
  assert.equal(route.stops[0].stage, 'TO_LOAD', 'the saved copy itself is not changed');
});

test('Arabic: phrases, filled-in values, and unknown server messages left in English', () => {
  assert.equal(translate('ar', 'Sign in'), 'تسجيل الدخول');
  assert.equal(translate('ar', 'Delivered to {name}?', { name: 'Olaya' }), 'تم التوصيل إلى Olaya؟');
  assert.equal(translate('en', 'Waiting to send: {n}', { n: 2 }), 'Waiting to send: 2');
  assert.equal(translate('ar', 'A brand new server message'), 'A brand new server message');
});

test('dates use the Gregorian calendar in both languages', () => {
  assert.equal(fmtDate('2026-12-19', 'en'), '19 Dec');
  assert.match(fmtDate('2026-12-19', 'ar'), /19/);
  assert.equal(fmtDate('not a date', 'en'), 'not a date');
});
