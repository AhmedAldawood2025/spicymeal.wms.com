'use strict';
// TEST-BRANCH ONLY: extra sample data so each change waiting for review can be tried in the demo.
// Called at the end of scripts/demo.js. Everything here is made up and marked TEST.
const S = require('../src/services');
const F = require('../src/finance');
const BK = require('../src/bank');
const AR = require('../src/receivables');
const SL = require('../src/sales');
const SF = require('../src/stafffacts');
const GL = require('../src/ledger');

module.exports = function demoExtras(db) {
  const user = (email) => db.prepare('SELECT * FROM users WHERE email=?').get(email);
  const mgr = user('warehouse'), acc = user('accounts'), cfo = user('cfo'), admin = user('admin');
  const branchUser = (name) => db.prepare('SELECT u.* FROM users u JOIN branches b ON b.id=u.branch_id WHERE b.branch_name=?').get(name);
  const bid = (name) => db.prepare('SELECT id FROM branches WHERE branch_name=?').get(name).id;
  const today = S.today();
  const day = (n) => S.addDays(today, n);
  const dmy = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
  const note = [];

  // 1) One order for the day: factory and warehouse items in one list (Jaroodiyah, tomorrow), waiting for both managers
  try {
    const w = S.listItems(db, { warehouse_id: 1 }).slice(0, 3), f = S.listItems(db, { warehouse_id: 2 }).slice(0, 2);
    S.saveDayOrder(db, branchUser('Jaroodiyah'), { date: day(1), submit: true, lines: [...w, ...f].map((i, k) => ({ item_id: i.id, quantity: 3 + k })) });
    note.push('Jaroodiyah sent one order for tomorrow with warehouse and factory items');
  } catch (e) { note.push(`(day order skipped: ${e.message})`); }

  // 2) Till sales from LazyWait: three business days for three branches, one cash shortage
  try {
    const days = [day(-3), day(-2), day(-1)];
    const br = [['TEST-LW-1', 'Al Jesh'], ['TEST-LW-2', 'Awjam'], ['TEST-LW-3', 'Safwa']];
    const data = { format: 'spicymeal.lazywait.v1', currency: 'SAR', from: days[0], to: days[2], branches: br.map(([id, n]) => ({ id, name_en: n })), days: [], closings: [] };
    let k = 0;
    for (const d of days) for (const [id] of br) {
      k++;
      const net = 4000 + k * 137, vat = Math.round(net * 15) / 100, gross = Math.round((net + vat) * 100) / 100;
      const cash = Math.round(gross * 30) / 100, card = Math.round(gross * 50) / 100, other = Math.round((gross - cash - card) * 100) / 100;
      const r2 = (x) => Math.round(x * 100) / 100, n = 120 + k;
      data.days.push({ branch_id: id, date: d, net_sales: net, vat, gross_sales: gross, discounts: 20, tips: 0, refunds: { count: 1, amount: -25 }, voids: { count: 1, amount: 18 }, order_count: n,
        payments: [{ method: 'Cash', kind: 'cash', amount: cash, orders: 40 }, { method: 'Mada', kind: 'card', amount: card, orders: 60 }, { method: 'TEST Delivery app', kind: 'other', amount: other, orders: n - 100 }],
        sources: [{ source: 'Cashier', orders: n - 40, gross_sales: r2(gross * 0.6), net_sales: r2(net * 0.6) }, { source: 'TEST Delivery app', orders: 40, gross_sales: r2(gross * 0.4), net_sales: r2(net * 0.4) }],
        order_types: [{ order_type: 'Dine in', orders: 30, gross_sales: r2(gross * 0.25), net_sales: r2(net * 0.25) }, { order_type: 'Takeaway', orders: n - 70, gross_sales: r2(gross * 0.35), net_sales: r2(net * 0.35) }, { order_type: 'Delivery', orders: 40, gross_sales: r2(gross * 0.4), net_sales: r2(net * 0.4) }],
        items: [['TEST Spicy chicken meal', 90 + k, 0.35], ['TEST Classic burger', 60 + k, 0.25], ['TEST Family box', 20 + k, 0.2], ['TEST Fries large', 110, 0.1], ['TEST Soft drink', 150, 0.1]]
          .map(([name, units, part], j) => ({ name, units, net_sales: r2(net * part), refunded_units: j === 0 && k === 2 ? 1 : 0 })) });
      const short = k === 4 ? 35 : 0;
      data.closings.push({ branch_id: id, closing_id: `TEST-CL-${k}`, terminal_name: 'TEST iPad 1', opened_at: `${d} 08:00`, closed_at: `${S.addDays(d, 1)} 01:30`, opened_by: 'TEST cashier', closed_by: 'TEST cashier',
        opening_cash: 500, sales_total: gross, cash: { system: cash, counted: cash - short }, cards: { system: card, counted: card }, other: { system: other, counted: other },
        card_brands: [{ brand: 'Mada', amount: card }], other_by_type: [{ name: 'TEST Delivery app', amount: other }], total_difference: -short, difference_reason: short ? 'TEST counted short' : '' });
    }
    SL.importSales(db, cfo, { data, confirm: true, file_name: 'TEST LazyWait sample.json' });
    note.push('Till Sales: 3 days x 3 branches with payments, channels, order types and menu items (one 35 SAR cash shortage)');
    // closings review: one closing already marked fine by accounts, the rest wait for review
    SL.reviewClosing(db, acc, { closing_id: 'TEST-CL-1', status: 'OK' });
    // cash collector: a login of its own; Awjam's first-day cash already received, the rest still with the branches
    const { hashPassword } = require('../src/crypto');
    db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('TEST Cash collector', 'collector', ?, 'CASH_COLLECTOR')").run(hashPassword(require('node:crypto').randomBytes(12).toString('hex')));
    const CC = require('../src/cashcollect');
    const col = user('collector');
    const c2 = db.prepare("SELECT * FROM lw_closings WHERE closing_id='TEST-CL-2'").get();
    CC.receive(db, col, { closing_ids: ['TEST-CL-2'], counted: (CC.internal.closingCash(c2) / 100).toFixed(2), received_on: day(-2), note: 'TEST' });
    note.push('Cash collection: login "collector"; one handover received, the others still to collect');
  } catch (e) { note.push(`(till sales skipped: ${e.message})`); }

  // 3) Bank statement: a line that pays an approved supplier payment request, and money in from a customer
  try {
    const FF = db.prepare("SELECT id FROM items WHERE item_code='W0003'").get().id;
    const r = S.supplierReceipt(db, mgr, { supplier_name: 'TEST Fresh Foods', invoice_no: 'TEST-INV-501', date: day(-2), lines: [{ item_id: FF, quantity: 10, unit_price: '64.00' }] });
    const sup = db.prepare("SELECT id FROM suppliers WHERE supplier_name='TEST Fresh Foods'").get().id;
    F.setInvoiceMatched(db, acc, r.id, { matched: true });
    const pr = F.createPaymentRequest(db, acc, { supplier_id: sup, receipt_ids: [r.id], add_vat: true });
    F.approveRequest(db, cfo, pr.id);
    const c = AR.saveCustomer(db, acc, null, { name: 'TEST Office Lunch Client', credit_days: 15 });
    const inv = AR.createInvoice(db, acc, { customer_id: c.id, date: day(-5), lines: [{ description: 'TEST 40 lunch boxes', quantity: 40, unit_price: '25' }] });
    const account = db.prepare("SELECT id FROM bank_accounts WHERE name='TEST Main account'").get().id;
    const money = (h) => (h / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
    BK.importStatement(db, acc, { account_id: account, file_name: 'TEST statement this week.csv', options: { amount_mode: 'SEPARATE' }, confirm: true, rows: [
      { row_number: 2, date: dmy(day(-1)), description: `TRF TEST FRESH FOODS ${pr.number}`, debit: money(pr.total_h), credit: '', reference: 'TEST-FT-501' },
      { row_number: 3, date: dmy(day(-1)), description: `TEST OFFICE LUNCH CLIENT ${inv.number}`, debit: '', credit: money(AR.getInvoice(db, acc, inv.id).open_h), reference: 'TEST-IN-501' }] });
    note.push(`Bank: a line pays payment request ${pr.number}; a money-in line pays invoice ${inv.number}`);
  } catch (e) { note.push(`(bank lines skipped: ${e.message})`); }

  // 4) Scheduling rules: a cover order and a branch shift a person never works; call center day shifts strict
  try {
    const sid = (no) => db.prepare('SELECT id FROM staff WHERE staff_no=?').get(no).id;
    const safwa = bid('Safwa'), awam = bid('Awamiyah');
    SF.saveFacts(db, admin, sid('TR-1'), { scheduling: 'SCHEDULED', daily_hours: 8, roles: ['CASHIER'], shifts: ['DAY', 'EVENING'], day_off: 'Sun', relief: 'YES', cover_rank: 1,
      never: [`b${safwa}|D`], pref: [`b${safwa}`, `b${awam}`], cover: [`b${safwa}`, `b${awam}`], note: 'TEST first to cover; never Safwa day shift' });
    SF.saveFacts(db, admin, sid('TN-1'), { scheduling: 'SCHEDULED', daily_hours: 8, roles: ['CASHIER'], shifts: ['EVENING'], day_off: null, relief: 'YES', cover_rank: 2, cover: [`b${safwa}`, `b${awam}`] });
    SF.saveRules(db, admin, { ...SF.getRules(db, admin).rules, off_per_week: 1, no_off_days: ['Thu', 'Fri'], min_rest_hours: 8, max_days_in_row: 7, day_before_off: 'NO', fair_day: 'STRICT', kw_cashier: 'NEED_SS', day_start: '12:00', day_end: '17:00', eve_start: '17:00', eve_end: '01:00' });
    note.push('Scheduling: TEST Person 5 covers first (never Safwa day shift), TEST Person 6 second; call-center day shifts strict');
  } catch (e) { note.push(`(scheduling rules skipped: ${e.message})`); }

  GL.applyRules(db); GL.sync(db, { force: true });
  return note;
};
