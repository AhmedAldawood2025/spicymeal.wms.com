'use strict';
// Problems found by trying the system as each kind of user. All test data is made up and marked TEST.
const test = require('node:test');
const assert = require('node:assert/strict');
const { openDb } = require('../src/db');
const S = require('../src/services');
const F = require('../src/finance');
const GL = require('../src/ledger');
const AR = require('../src/receivables');
const VT = require('../src/vat');

function setup() {
  const { db } = openDb(':memory:');
  const user = (email) => db.prepare('SELECT * FROM users WHERE email=?').get(email);
  const item = (code) => db.prepare('SELECT id FROM items WHERE item_code=?').get(code).id;
  return { db, mgr: user('warehouse'), fmgr: user('factory'), acc: user('accounts'), cfo: user('cfo'), user, item, acct: (key) => GL.accountFor(db, key) };
}
const D = S.today();
const TOMORROW = S.addDays(D, 1);

test('money received: the same invoice listed twice is refused with a clear message, not a server error', () => {
  const { db, acc, acct } = setup();
  const c = AR.saveCustomer(db, acc, null, { name: 'TEST Receipt client' });
  const i = AR.createInvoice(db, acc, { customer_id: c.id, date: D, lines: [{ description: 'TEST meals', quantity: 1, unit_price: '100' }] });
  const body = { customer_id: c.id, date: D, amount: '115', account_id: acct('CASH_HQ'), allocations: [{ invoice_id: i.id, amount: '57.50' }, { invoice_id: i.id, amount: '57.50' }] };
  assert.throws(() => AR.addReceipt(db, acc, body), (e) => e.status === 400 && /listed twice/.test(e.message));
  assert.equal(db.prepare('SELECT COUNT(*) n FROM cust_receipts').get().n, 0, 'nothing is saved');
  AR.addReceipt(db, acc, { ...body, allocations: [{ invoice_id: i.id, amount: '115' }] });
  assert.equal(AR.getInvoice(db, acc, i.id).open_h, 0);
});
