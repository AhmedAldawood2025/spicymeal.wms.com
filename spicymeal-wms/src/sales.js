'use strict';
// Till sales and till closings from LazyWait (the restaurant tills), and how they go into the books.
//
//   • What comes in: one file (or one push) in the "spicymeal.lazywait.v1" format below, with each branch's sales for each
//     business day (net, VAT, gross…) and each till closing (cash, cards, other payments, counted cash, the difference).
//     A day or closing brought in again replaces what was there, so a file can be loaded twice without counting twice.
//   • Who sees it: the CFO and the administrator only. Only the CFO maps payment types to accounts and switches booking on.
//   • The books (only once the CFO switches booking on, and from the day the CFO chooses):
//       a day's sales:   Dr Till sales not yet closed (gross) · Cr Restaurant sales (net) · Cr VAT on sales · Cr the part of
//                        gross that is neither net nor VAT (kept on an account of its own so it can be looked into)
//       a till closing:  Dr Till cash of the branch (cash taken + any over/short) · Dr each card or other payment type
//                        · Cr Till sales not yet closed (the closing's sales) · Dr/Cr Cash shortages and overs
//     "Till sales not yet closed" is left with what was sold on shifts that are still open, so it shows what to chase.
//
// File format (amounts in SAR, as LazyWait shows them):
//   { format: 'spicymeal.lazywait.v1', currency: 'SAR', from, to,
//     branches: [{ id, name_en, name_ar }],
//     days: [{ branch_id, date, net_sales, vat, gross_sales, discounts, tips, refunds: {count, amount}, voids: {count, amount}, order_count }],
//     closings: [{ branch_id, business_date, closing_id, terminal_name, opened_at, closed_at, opened_by, closed_by, opening_cash, sales_total,
//                  cash: {system, counted}, cards: {system, counted}, other: {system, counted}, card_brands: [{brand, amount}],
//                  other_by_type: [{name, amount}], cash_added, cash_removed, cash_end, total_difference, difference_reason }] }
const crypto = require('node:crypto');
const S = require('./services');
const GL = require('./ledger');

const { AppError, bad, conflict, audit, now, today, reqDate, addDays } = S;
const { meta, setMeta, str, sar } = GL.internal;
const CFO = 'CFO', ADM = 'ADMIN';
const FORMAT = 'spicymeal.lazywait.v1';

const canSee = (u) => u && (u.role === CFO || u.role === ADM);
const seeOnly = (u) => { if (!canSee(u)) throw new AppError(403, 'Only the CFO and the administrator can see till sales'); };
const cfoOnly = (u) => { if (!u || u.role !== CFO) throw new AppError(403, 'Only the CFO can do this'); };

/** Booking into the books is on (switched by the CFO). The statements use this to drop their "no sales yet" note. */
const linked = (db) => meta(db, 'lw.book') === '1';
const bookFrom = (db) => meta(db, 'lw.book_from') || null;

// ───────────────────────── reading a file ─────────────────────────
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
function money(v, where, { nullable = false } = {}) {
  if (v === undefined || v === null || v === '') { if (nullable) return null; return 0; }
  const n = typeof v === 'number' ? v : Number(String(v).replace(/,/g, ''));
  if (!Number.isFinite(n) || Math.abs(n) > 1e9) throw bad(`${where}: “${String(v).slice(0, 20)}” is not an amount`);
  return Math.round(n * 100);
}
const count = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0; };
const text = (v, max = 200) => str(v, max);
// The business day a closing belongs to when the file does not say: LazyWait's day runs to 04:00 (closed_at is local time).
function closedDay(closedAt) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2})/.exec(String(closedAt || ''));
  if (!m) return null;
  return Number(m[2]) < 4 ? addDays(m[1], -1) : m[1];
}

/** Checks a file and turns it into rows in halalas. Throws on a file that is not ours; problems in a row are listed. */
function readFile(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw bad('This is not a LazyWait sales file');
  if (data.format !== FORMAT) throw bad(`This is not a LazyWait sales file (expected format “${FORMAT}”)`);
  if (data.currency && data.currency !== 'SAR') throw bad(`The file is in ${String(data.currency).slice(0, 5)}; only SAR is taken`);
  const list = (k) => { const v = data[k] ?? []; if (!Array.isArray(v)) throw bad(`“${k}” must be a list`); return v; };
  const branches = new Map();
  for (const b of list('branches')) {
    const id = text(b?.id, 64);
    if (!id) throw bad('A branch in the file has no id');
    branches.set(id, { lw_id: id, name_en: text(b.name_en, 120), name_ar: text(b.name_ar, 120) });
  }
  const problems = [];
  const days = [], seenDay = new Set();
  list('days').forEach((d, i) => {
    const where = `Day ${i + 1}`;
    try {
      const lw = text(d?.branch_id, 64);
      if (!lw || !branches.has(lw)) throw bad(`${where}: branch “${lw || ''}” is not in the file's branch list`);
      if (!isDay(d.date)) throw bad(`${where}: “${String(d.date).slice(0, 20)}” is not a date`);
      const k = `${lw}|${d.date}`;
      if (seenDay.has(k)) throw bad(`${where}: the same branch and day are in the file twice`);
      seenDay.add(k);
      days.push({ lw_branch: lw, business_date: d.date, net_h: money(d.net_sales, where), vat_h: money(d.vat, where), gross_h: money(d.gross_sales, where),
        discounts_h: money(d.discounts, where), tips_h: money(d.tips, where), refunds_h: money(d.refunds?.amount, where), refund_count: count(d.refunds?.count),
        voids_h: money(d.voids?.amount, where), void_count: count(d.voids?.count), order_count: count(d.order_count) });
    } catch (e) { if (e instanceof AppError) problems.push(e.message); else throw e; }
  });
  const closings = [], seenClosing = new Set();
  list('closings').forEach((c, i) => {
    const where = `Closing ${i + 1}`;
    try {
      const lw = text(c?.branch_id, 64), cid = text(c?.closing_id, 64);
      if (!lw || !branches.has(lw)) throw bad(`${where}: branch “${lw || ''}” is not in the file's branch list`);
      if (!cid) throw bad(`${where}: no closing id`);
      if (seenClosing.has(cid)) throw bad(`${where}: closing ${cid} is in the file twice`);
      seenClosing.add(cid);
      const day = isDay(c.business_date) ? c.business_date : closedDay(c.closed_at);
      if (!day) throw bad(`${where}: no business day and no closing time`);
      const m = (v) => money(v, where, { nullable: true });
      const tenders = [
        ...(Array.isArray(c.card_brands) ? c.card_brands : []).map((t) => ({ kind: 'CARD', name: text(t?.brand, 80), amount_h: money(t?.amount, where) })),
        ...(Array.isArray(c.other_by_type) ? c.other_by_type : []).map((t) => ({ kind: 'OTHER', name: text(t?.name, 80), amount_h: money(t?.amount, where) })),
      ].filter((t) => t.name && t.amount_h);
      closings.push({ closing_id: cid, lw_branch: lw, business_date: day, terminal: text(c.terminal_name, 80), opened_at: text(c.opened_at, 30), closed_at: text(c.closed_at, 30),
        opened_by: text(c.opened_by, 120), closed_by: text(c.closed_by, 120), opening_cash_h: m(c.opening_cash), sales_h: m(c.sales_total),
        cash_system_h: m(c.cash?.system), cash_counted_h: m(c.cash?.counted), cards_system_h: m(c.cards?.system), cards_counted_h: m(c.cards?.counted),
        other_system_h: m(c.other?.system), other_counted_h: m(c.other?.counted), cash_added_h: m(c.cash_added), cash_removed_h: m(c.cash_removed), cash_end_h: m(c.cash_end),
        difference_h: m(c.total_difference), reason: text(c.difference_reason, 500), tenders: JSON.stringify(tenders) });
    } catch (e) { if (e instanceof AppError) problems.push(e.message); else throw e; }
  });
  if (!days.length && !closings.length && !problems.length) throw bad('There is nothing to import in this file');
  return { branches: [...branches.values()], days, closings, problems };
}

// ───────────────────────── matching LazyWait branches to ours ─────────────────────────
// Names are spelt differently (Al-Zuhur / Zuhoor, Al Jesh / Jish): compare their consonants, without a leading "al".
const skeleton = (s) => String(s || '').toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter((w) => w && w !== 'al').map((w) => w.replace(/^al(?=.{3})/, ''))
  .join('').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
function suggestBranch(db, name) {
  const k = skeleton(name);
  if (k.length < 2) return null;
  const ours = db.prepare('SELECT id, branch_name, branch_code FROM branches WHERE active=1').all();
  const exact = ours.filter((b) => skeleton(b.branch_name) === k || skeleton(b.branch_code) === k);
  if (exact.length === 1) return exact[0].id;
  if (exact.length) return null;
  const near = ours.filter((b) => { const o = skeleton(b.branch_name); return o.length >= 3 && (k.startsWith(o) || o.startsWith(k)); });
  return near.length === 1 ? near[0].id : null;
}
function rememberBranches(db, list) {
  const get = db.prepare('SELECT * FROM lw_branches WHERE lw_id=?');
  const ins = db.prepare('INSERT INTO lw_branches (lw_id, name_en, name_ar, branch_id, seen_at) VALUES (?,?,?,?,?)');
  const upd = db.prepare('UPDATE lw_branches SET name_en=COALESCE(?, name_en), name_ar=COALESCE(?, name_ar), seen_at=? WHERE lw_id=?');
  for (const b of list) {
    if (get.get(b.lw_id)) upd.run(b.name_en, b.name_ar, now(), b.lw_id);
    else {
      const taken = new Set(db.prepare('SELECT branch_id FROM lw_branches WHERE branch_id IS NOT NULL').all().map((r) => r.branch_id));
      const s = suggestBranch(db, b.name_en);
      ins.run(b.lw_id, b.name_en, b.name_ar, s && !taken.has(s) ? s : null, now());
    }
  }
}

// ───────────────────────── import ─────────────────────────
const DAY_COLS = ['net_h', 'vat_h', 'gross_h', 'discounts_h', 'tips_h', 'refunds_h', 'refund_count', 'voids_h', 'void_count', 'order_count'];
const CLOSING_COLS = ['lw_branch', 'business_date', 'terminal', 'opened_at', 'closed_at', 'opened_by', 'closed_by', 'opening_cash_h', 'sales_h', 'cash_system_h', 'cash_counted_h',
  'cards_system_h', 'cards_counted_h', 'other_system_h', 'other_counted_h', 'cash_added_h', 'cash_removed_h', 'cash_end_h', 'difference_h', 'reason', 'tenders'];
const same = (a, b, cols) => cols.every((c) => (a[c] ?? null) === (b[c] ?? null));

function evaluate(db, f) {
  const dayOf = db.prepare('SELECT * FROM lw_days WHERE lw_branch=? AND business_date=?');
  const closingOf = db.prepare('SELECT * FROM lw_closings WHERE closing_id=?');
  let added = 0, changed = 0, unchanged = 0;
  const mark = (old, row, cols) => { const o = !old ? 'NEW' : same(old, row, cols) ? 'SAME' : 'CHANGED'; if (o === 'NEW') added++; else if (o === 'SAME') unchanged++; else changed++; return o; };
  const days = f.days.map((d) => ({ ...d, outcome: mark(dayOf.get(d.lw_branch, d.business_date), d, DAY_COLS) }));
  const closings = f.closings.map((c) => ({ ...c, outcome: mark(closingOf.get(c.closing_id), c, CLOSING_COLS) }));
  const dates = [...days.map((d) => d.business_date), ...closings.map((c) => c.business_date)].sort();
  const known = new Map(db.prepare('SELECT l.lw_id, l.branch_id, l.ignored, b.branch_name FROM lw_branches l LEFT JOIN branches b ON b.id=l.branch_id').all().map((r) => [r.lw_id, r]));
  const branches = f.branches.map((b) => {
    const k = known.get(b.lw_id), s = k ? null : suggestBranch(db, b.name_en);
    const ds = days.filter((d) => d.lw_branch === b.lw_id), cs = closings.filter((c) => c.lw_branch === b.lw_id);
    return { ...b, branch_id: k ? k.branch_id : s, branch_name: k ? k.branch_name : s ? db.prepare('SELECT branch_name FROM branches WHERE id=?').get(s).branch_name : null,
      ignored: !!k?.ignored, new: !k, days: ds.length, closings: cs.length, gross_h: ds.reduce((x, d) => x + d.gross_h, 0), net_h: ds.reduce((x, d) => x + d.net_h, 0),
      vat_h: ds.reduce((x, d) => x + d.vat_h, 0), closed_sales_h: cs.reduce((x, c) => x + (c.sales_h || 0), 0), cash_diff_h: cs.reduce((x, c) => x + cashDiff(c), 0) };
  }).filter((b) => b.days || b.closings || b.new);
  return { days, closings, branches, summary: { days: days.length, closings: closings.length, added, changed, unchanged, problems: f.problems, date_from: dates[0] || null, date_to: dates[dates.length - 1] || null } };
}

function save(db, user, f, ev, source, fileName) {
  rememberBranches(db, f.branches);
  const impId = Number(db.prepare(`INSERT INTO lw_imports (source, file_name, date_from, date_to, day_count, closing_count, added_count, changed_count, same_count, imported_by, imported_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(source, fileName, ev.summary.date_from, ev.summary.date_to, ev.days.length, ev.closings.length, ev.summary.added, ev.summary.changed, ev.summary.unchanged, user?.id ?? null, now()).lastInsertRowid);
  const upDay = db.prepare(`INSERT INTO lw_days (lw_branch, business_date, ${DAY_COLS.join(', ')}, import_id, updated_at) VALUES (?,?,${DAY_COLS.map(() => '?').join(',')},?,?)
    ON CONFLICT(lw_branch, business_date) DO UPDATE SET ${DAY_COLS.map((c) => `${c}=excluded.${c}`).join(', ')}, import_id=excluded.import_id, updated_at=excluded.updated_at`);
  for (const d of ev.days) if (d.outcome !== 'SAME') upDay.run(d.lw_branch, d.business_date, ...DAY_COLS.map((c) => d[c]), impId, now());
  const upClosing = db.prepare(`INSERT INTO lw_closings (closing_id, ${CLOSING_COLS.join(', ')}, import_id, updated_at) VALUES (?,${CLOSING_COLS.map(() => '?').join(',')},?,?)
    ON CONFLICT(closing_id) DO UPDATE SET ${CLOSING_COLS.map((c) => `${c}=excluded.${c}`).join(', ')}, import_id=excluded.import_id, updated_at=excluded.updated_at`);
  for (const c of ev.closings) if (c.outcome !== 'SAME') upClosing.run(c.closing_id, ...CLOSING_COLS.map((k) => c[k]), impId, now());
  audit(db, user, 'LW_IMPORTED', 'lw_import', impId, `Till sales brought in from LazyWait${source === 'PUSH' ? ' (automatic)' : ''}: ${ev.days.length} day(s), ${ev.closings.length} closing(s), ${ev.summary.date_from || ''} to ${ev.summary.date_to || ''}`,
    { added: ev.summary.added, changed: ev.summary.changed, same: ev.summary.unchanged });
  return impId;
}

/** Upload: without confirm, a preview of what the file holds and what it would change; with confirm: true, saved. */
function importSales(db, user, body) {
  seeOnly(user);
  return db.tx(() => {
    const f = readFile(body.data);
    const ev = evaluate(db, f);
    const view = { summary: ev.summary, branches: ev.branches };
    if (body.confirm !== true) return { saved: false, ...view };
    if (f.problems.length) throw bad(`The file has ${f.problems.length} problem(s). Fix the file and try again: ${f.problems.slice(0, 3).join('; ')}`);
    const id = save(db, user, f, ev, 'UPLOAD', text(body.file_name, 200) || 'LazyWait file');
    return { saved: true, import_id: id, ...view };
  });
}

/** The automatic daily push (a scheduled job sends the day with the key the CFO or administrator made). */
function push(db, authHeader, body) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,200})$/.exec(String(authHeader || ''));
  const want = meta(db, 'lw.push_key');
  const got = m ? crypto.createHash('sha256').update(m[1]).digest('hex') : '';
  if (!want || !m || got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) throw new AppError(401, 'Wrong or missing key');
  return db.tx(() => {
    const f = readFile(body);
    if (f.problems.length) throw bad(`The data has ${f.problems.length} problem(s): ${f.problems.slice(0, 3).join('; ')}`);
    const ev = evaluate(db, f);
    const id = save(db, null, f, ev, 'PUSH', text(body.file_name, 200) || 'Automatic');
    return { saved: true, import_id: id, summary: ev.summary };
  });
}
function newPushKey(db, user) {
  seeOnly(user);
  const key = crypto.randomBytes(24).toString('base64url');
  setMeta(db, 'lw.push_key', crypto.createHash('sha256').update(key).digest('hex'));
  setMeta(db, 'lw.push_key_at', now());
  audit(db, user, 'LW_PUSH_KEY', 'lw', null, 'New key made for the automatic LazyWait sales push (the old key no longer works)');
  return { key, note: 'Copy this key now: it is not shown again.' };
}

// ───────────────────────── what the screens show ─────────────────────────
const cashDiff = (c) => (c.cash_counted_h == null || c.cash_system_h == null ? 0 : c.cash_counted_h - c.cash_system_h);
const branchRows = (db) => db.prepare(`SELECT l.*, b.branch_name FROM lw_branches l LEFT JOIN branches b ON b.id=l.branch_id ORDER BY l.ignored, COALESCE(b.branch_name, l.name_en)`).all();
function period(q) {
  const to = q.to ? reqDate(q.to, 'to') : addDays(today(), -1);
  const from = q.from ? reqDate(q.from, 'from') : `${to.slice(0, 7)}-01`;
  if (from > to) throw bad('The period ends before it starts');
  return { from, to };
}

/** Sales per branch and day for a period, with the closings' totals beside them. */
function overview(db, user, q = {}) {
  seeOnly(user);
  const { from, to } = period(q);
  const lw = q.branch ? text(q.branch, 64) : null;
  const branches = branchRows(db);
  const days = db.prepare(`SELECT * FROM lw_days WHERE business_date BETWEEN ? AND ? ${lw ? 'AND lw_branch=?' : ''} ORDER BY business_date DESC, lw_branch`).all(...[from, to, ...(lw ? [lw] : [])]);
  const cl = db.prepare(`SELECT lw_branch, business_date, COUNT(*) n, SUM(COALESCE(sales_h,0)) sales_h, SUM(COALESCE(cash_counted_h,0) - COALESCE(cash_system_h,0)) cash_diff_h,
      SUM(COALESCE(difference_h,0)) diff_h FROM lw_closings WHERE business_date BETWEEN ? AND ? GROUP BY lw_branch, business_date`).all(from, to);
  const clKey = new Map(cl.map((r) => [`${r.lw_branch}|${r.business_date}`, r]));
  const byId = new Map(branches.map((b) => [b.lw_id, b]));
  const rows = days.filter((d) => !byId.get(d.lw_branch)?.ignored).map((d) => {
    const c = clKey.get(`${d.lw_branch}|${d.business_date}`), b = byId.get(d.lw_branch);
    return { ...d, branch_name: b?.branch_name || null, lw_name: b?.name_en || d.lw_branch, matched: !!b?.branch_id, gap_h: d.gross_h - d.net_h - d.vat_h,
      closings: c?.n || 0, closed_sales_h: c?.sales_h || 0, cash_diff_h: c?.cash_diff_h || 0, diff_h: c?.diff_h || 0 };
  });
  const sum = (k) => rows.reduce((s, r) => s + (r[k] || 0), 0);
  const perBranch = new Map();
  for (const r of rows) {
    const k = r.lw_branch, p = perBranch.get(k) || { lw_branch: k, branch_name: r.branch_name, lw_name: r.lw_name, matched: r.matched, days: 0, net_h: 0, vat_h: 0, gross_h: 0, orders: 0, cash_diff_h: 0 };
    p.days++; p.net_h += r.net_h; p.vat_h += r.vat_h; p.gross_h += r.gross_h; p.orders += r.order_count; p.cash_diff_h += r.cash_diff_h;
    perBranch.set(k, p);
  }
  const warnings = [];
  const unmatched = branches.filter((b) => !b.branch_id && !b.ignored);
  if (unmatched.length) warnings.push({ kind: 'UNMATCHED', text: `${unmatched.length} LazyWait branch(es) are not matched to a branch here`, names: unmatched.map((b) => b.name_en || b.lw_id) });
  const gaps = rows.filter((r) => Math.abs(r.gap_h) >= 100);
  if (gaps.length) warnings.push({ kind: 'GAP', text: `${gaps.length} branch day(s) where gross sales are not net sales plus VAT` });
  const last = db.prepare('SELECT * FROM lw_imports ORDER BY id DESC LIMIT 1').get() || null;
  return { from, to, branch: lw, settings: settingsView(db), rows, branches: [...perBranch.values()].sort((a, b) => b.gross_h - a.gross_h), all_branches: branches,
    totals: { net_h: sum('net_h'), vat_h: sum('vat_h'), gross_h: sum('gross_h'), gap_h: sum('gap_h'), orders: sum('order_count'), cash_diff_h: sum('cash_diff_h'), closed_sales_h: sum('closed_sales_h') },
    warnings, last_import: last, can: { settings: user.role === CFO, branches: true } };
}

function listClosings(db, user, q = {}) {
  seeOnly(user);
  const { from, to } = period(q);
  const lw = q.branch ? text(q.branch, 64) : null;
  const rows = db.prepare(`SELECT c.*, l.name_en AS lw_name, b.branch_name FROM lw_closings c JOIN lw_branches l ON l.lw_id=c.lw_branch LEFT JOIN branches b ON b.id=l.branch_id
    WHERE l.ignored=0 AND c.business_date BETWEEN ? AND ? ${lw ? 'AND c.lw_branch=?' : ''} ORDER BY c.business_date DESC, c.closed_at DESC`).all(...[from, to, ...(lw ? [lw] : [])])
    .map((c) => ({ ...c, tenders: JSON.parse(c.tenders || '[]'), cash_diff_h: cashDiff(c) }));
  const list = q.short === '1' ? rows.filter((c) => c.cash_diff_h < 0) : rows;
  return { from, to, branch: lw, rows: list, totals: { sales_h: list.reduce((s, c) => s + (c.sales_h || 0), 0), cash_diff_h: list.reduce((s, c) => s + c.cash_diff_h, 0),
    short_h: list.reduce((s, c) => s + Math.min(0, c.cash_diff_h), 0), over_h: list.reduce((s, c) => s + Math.max(0, c.cash_diff_h), 0) } };
}

function listImports(db, user) {
  seeOnly(user);
  return db.prepare('SELECT i.*, u.name AS by_name FROM lw_imports i LEFT JOIN users u ON u.id=i.imported_by ORDER BY i.id DESC LIMIT 100').all();
}

// ───────────────────────── settings ─────────────────────────
const tenderKey = (kind, name) => `${kind}:${name}`;
function tendersSeen(db) {
  const seen = new Map();
  for (const r of db.prepare('SELECT tenders FROM lw_closings').all()) for (const t of JSON.parse(r.tenders || '[]')) {
    const k = tenderKey(t.kind, t.name), s = seen.get(k) || { kind: t.kind, name: t.name, amount_h: 0 };
    s.amount_h += t.amount_h; seen.set(k, s);
  }
  return seen;
}
function settingsView(db) {
  const map = new Map(db.prepare("SELECT ref, value FROM gl_maps WHERE kind='LW_TENDER'").all().map((r) => [r.ref, r.value]));
  const seen = tendersSeen(db);
  for (const ref of map.keys()) if (!seen.has(ref)) { const [kind, ...n] = ref.split(':'); seen.set(ref, { kind, name: n.join(':'), amount_h: 0 }); }
  const acc = (key) => db.prepare('SELECT id, code, name_en, name_ar FROM gl_accounts WHERE sys_key=?').get(key) || null;
  return { book: linked(db), book_from: bookFrom(db), first_day: db.prepare('SELECT MIN(business_date) d FROM lw_days').get().d, push_key_at: meta(db, 'lw.push_key_at'),
    tenders: [...seen.entries()].map(([ref, t]) => ({ ref, ...t, account_id: map.get(ref) ?? null })).sort((a, b) => b.amount_h - a.amount_h),
    defaults: { CARD: acc('LW_CARDS'), OTHER: acc('LW_OTHER') } };
}
function getSettings(db, user) {
  seeOnly(user);
  // every bank account kept here can be chosen (its account in the books is made when first needed)
  db.tx(() => { for (const b of db.prepare('SELECT id FROM bank_accounts WHERE active=1').all()) GL.accountFor(db, `BANK:${b.id}`); });
  const accounts = db.prepare("SELECT id, code, name_en, name_ar, type, grp, sys_key FROM gl_accounts WHERE active=1 AND type='ASSET' ORDER BY code").all();
  return { ...settingsView(db), branches: branchRows(db), our_branches: db.prepare('SELECT id, branch_name FROM branches WHERE active=1 ORDER BY branch_name').all(), accounts, can: { settings: user.role === CFO } };
}
/** Which of our branches each LazyWait branch is (or that it is not one of ours). CFO or administrator. */
function saveBranches(db, user, body) {
  seeOnly(user);
  if (!Array.isArray(body.rows)) throw bad('Nothing to save');
  return db.tx(() => {
    const used = new Map();
    for (const r of body.rows) {
      const lw = text(r.lw_id, 64);
      const row = lw && db.prepare('SELECT * FROM lw_branches WHERE lw_id=?').get(lw);
      if (!row) throw bad(`LazyWait branch ${lw || ''} is not known here`);
      const ignored = r.ignored === true;
      const bid = ignored || r.branch_id === '' || r.branch_id == null ? null : S.id(r.branch_id, 'branch');
      if (bid && !db.prepare('SELECT 1 FROM branches WHERE id=?').get(bid)) throw bad('Unknown branch');
      if (bid && used.has(bid)) throw bad(`${row.name_en || lw} and ${used.get(bid)} are matched to the same branch`);
      if (bid) used.set(bid, row.name_en || lw);
      if (row.branch_id !== bid || !!row.ignored !== ignored) {
        db.prepare('UPDATE lw_branches SET branch_id=?, ignored=? WHERE lw_id=?').run(bid, ignored ? 1 : 0, lw);
        audit(db, user, 'LW_BRANCH', 'lw_branch', null, `LazyWait branch ${row.name_en || lw}: ${ignored ? 'not one of ours' : bid ? `matched to branch #${bid}` : 'not matched'}`);
      }
    }
    const clash = db.prepare('SELECT branch_id FROM lw_branches WHERE branch_id IS NOT NULL GROUP BY branch_id HAVING COUNT(*)>1').get();
    if (clash) throw bad('Two LazyWait branches are matched to the same branch');
    return { rows: branchRows(db) };
  });
}
/** CFO: the account each payment type goes to, and whether (and from which day) till sales are booked. */
function saveSettings(db, user, body) {
  cfoOnly(user);
  return db.tx(() => {
    if (Array.isArray(body.tenders)) {
      for (const t of body.tenders) {
        const ref = text(t.ref, 200);
        if (!ref || !/^(CARD|OTHER):./.test(ref)) throw bad('Unknown payment type');
        const acc = t.account_id === '' || t.account_id == null ? null : S.id(t.account_id, 'account');
        if (acc && !db.prepare("SELECT 1 FROM gl_accounts WHERE id=? AND active=1 AND type='ASSET'").get(acc)) throw bad('Choose an asset account (a bank, or money to receive)');
        if (acc) db.prepare("INSERT INTO gl_maps (kind, ref, value) VALUES ('LW_TENDER', ?, ?) ON CONFLICT(kind, ref) DO UPDATE SET value=excluded.value").run(ref, acc);
        else db.prepare("DELETE FROM gl_maps WHERE kind='LW_TENDER' AND ref=?").run(ref);
      }
    }
    if (body.book !== undefined) {
      const on = body.book === true;
      const from = on ? reqDate(body.book_from, 'first day to book') : bookFrom(db);
      if (on && S.isLocked(db, from)) throw conflict('That month is closed. Choose a first day in an open month.');
      if (on !== linked(db) || from !== bookFrom(db)) {
        setMeta(db, 'lw.book', on ? '1' : '0');
        if (from) setMeta(db, 'lw.book_from', from);
        audit(db, user, 'LW_BOOKING', 'lw', null, on ? `Till sales from LazyWait are booked from ${from}` : 'Till sales from LazyWait are no longer booked');
      }
    }
    audit(db, user, 'LW_SETTINGS', 'lw', null, 'LazyWait payment types saved');
    return getSettings(db, user);
  });
}

// ───────────────────────── the books ─────────────────────────
// Splits a total over the payment types the cashier entered, in proportion (what LazyWait counted on the orders is the total;
// the cashier's split by type is not always the same total). Whatever cannot be placed goes to the default account.
function splitOver(total, parts) {
  const pos = parts.filter((p) => p.amount_h > 0), sum = pos.reduce((s, p) => s + p.amount_h, 0);
  if (!total) return [];
  if (!sum) return [{ name: null, v: total }];
  let left = total;
  return pos.map((p, i) => { const v = i === pos.length - 1 ? left : Math.round((total * p.amount_h) / sum); left -= v; return { name: p.name, v }; });
}
function glEntries(ctx) {
  const { db } = ctx;
  if (!linked(db)) return;
  const from = bookFrom(db) || '0000-00-00';
  const ours = new Map(db.prepare('SELECT l.lw_id, l.branch_id, b.branch_name FROM lw_branches l JOIN branches b ON b.id=l.branch_id WHERE l.ignored=0').all().map((r) => [r.lw_id, r]));
  const tmap = new Map(db.prepare("SELECT g.ref, g.value FROM gl_maps g JOIN gl_accounts a ON a.id=g.value WHERE g.kind='LW_TENDER' AND a.active=1").all().map((r) => [r.ref, r.value]));
  const tenderAcc = (kind, name) => (name && tmap.get(tenderKey(kind, name))) || ctx.acc(kind === 'CARD' ? 'LW_CARDS' : 'LW_OTHER');
  for (const d of db.prepare('SELECT * FROM lw_days WHERE business_date>=? ORDER BY id').all(from)) {
    const br = ours.get(d.lw_branch);
    if (!br) continue;
    const b = br.branch_id, gap = d.gross_h - d.net_h - d.vat_h;
    ctx.add({ source: `LWD:${d.id}`, date: d.business_date, ref: `LW ${d.business_date}`, memo: `Till sales ${br.branch_name} ${d.business_date} (LazyWait, ${d.order_count} orders)`, lines: [
      { a: ctx.acc('LW_UNCLOSED'), v: d.gross_h, b }, { a: ctx.acc('SALES_FOOD'), v: -d.net_h, b },
      { a: ctx.acc('VAT_OUTPUT'), v: -d.vat_h, b, vb: 'SALES', base: d.net_h }, { a: ctx.acc('LW_SALES_GAP'), v: -gap, b }] });
  }
  for (const c of db.prepare('SELECT * FROM lw_closings WHERE business_date>=? AND sales_h IS NOT NULL ORDER BY id').all(from)) {
    const br = ours.get(c.lw_branch);
    if (!br) continue;
    const b = br.branch_id, tenders = JSON.parse(c.tenders || '[]');
    const cards = c.cards_system_h || 0, other = c.other_system_h || 0, diff = cashDiff(c);
    const lines = [{ a: ctx.acc(`TILL:${b}`), v: c.sales_h - cards - other + diff, b }, { a: ctx.acc('LW_UNCLOSED'), v: -c.sales_h, b }, { a: ctx.acc('CASH_DIFF'), v: -diff, b }];
    for (const [kind, total] of [['CARD', cards], ['OTHER', other]]) for (const s of splitOver(total, tenders.filter((t) => t.kind === kind))) lines.push({ a: tenderAcc(kind, s.name), v: s.v, b });
    ctx.add({ source: `LWC:${c.id}`, date: c.business_date, ref: `LW ${c.terminal || 'till'}`, memo: `Till closed ${br.branch_name} ${c.business_date}${c.closed_by ? ` by ${c.closed_by}` : ''}${diff ? ` — cash ${diff < 0 ? 'short' : 'over'} ${sar(Math.abs(diff))}` : ''}`, lines });
  }
}

/** For the books check: matched branches with no sales on a day since booking started (up to yesterday). */
function missingDays(db) {
  if (!linked(db)) return [];
  const from = bookFrom(db), to = addDays(today(), -1);
  if (!from || from > to) return [];
  const out = [];
  const have = new Set(db.prepare('SELECT lw_branch || \'|\' || business_date k FROM lw_days WHERE business_date BETWEEN ? AND ?').all(from, to).map((r) => r.k));
  // each branch from its own first day on LazyWait (branches went live on different days)
  const brs = db.prepare(`SELECT l.lw_id, b.branch_name, (SELECT MIN(business_date) FROM lw_days d WHERE d.lw_branch=l.lw_id) first FROM lw_branches l
    JOIN branches b ON b.id=l.branch_id WHERE l.ignored=0`).all().filter((b) => b.first);
  for (let d = from; d <= to && out.length < 200; d = addDays(d, 1)) for (const b of brs) if (d >= b.first && !have.has(`${b.lw_id}|${d}`)) out.push({ date: d, branch_name: b.branch_name });
  return out;
}

module.exports = { importSales, push, newPushKey, overview, listClosings, listImports, getSettings, saveBranches, saveSettings, glEntries, linked, missingDays, canSee,
  internal: { readFile, skeleton, suggestBranch, splitOver, closedDay, FORMAT } };
