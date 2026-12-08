'use strict';
// Recurring payments: rent, salaries, electricity, government fees and the like.
//   • cost centers come only from an imported file (codes kept exactly as written, nothing ever deleted);
//   • a recurring payment is the definition; every due period is its own row (an "occurrence");
//   • each payment made against a period is kept, and a mistake is reversed, never deleted.
// All money is integer halalas (1 SAR = 100). Dates are Riyadh business dates (YYYY-MM-DD).
const S = require('./services');

const { AppError, money, audit, id, reqDate, bad, notFound, conflict, now, today, addDays } = S;
const ACC = 'ACCOUNTANT', CFO = 'CFO', ADM = 'ADMIN';
const canSee = (u) => { if (![ACC, CFO, ADM].includes(u.role)) throw new AppError(403, 'You do not have access to this'); };
const finOnly = (u) => { if (![ACC, CFO].includes(u.role)) throw new AppError(403, 'Accounts access only'); };
const admOnly = (u) => { if (u.role !== ADM) throw new AppError(403, 'Only the administrator can do this'); };
const sar = (h) => (h / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const text = (v, field, max, required = false) => {
  if (v !== undefined && v !== null && typeof v !== 'string' && typeof v !== 'number') throw bad(`Invalid ${field}`);
  const s = String(v ?? '').trim().replace(/\s+/g, ' ');
  if (!s) { if (required) throw bad(`${field} is required`); return null; }
  if (s.length > max) throw bad(`${field} is too long (at most ${max} characters)`);
  return s;
};
const oneOf = (v, list, field) => { if (!list.includes(v)) throw bad(`Invalid ${field}`); return v; };
const meta = (db, k) => db.prepare('SELECT value FROM app_meta WHERE key=?').get(k)?.value;
const lastId = (r) => Number(r.lastInsertRowid);

// ───────────────────────── expense categories ─────────────────────────
function listCategories(db, user) {
  canSee(user);
  const all = db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM recurring_payments r WHERE r.category_id=c.id OR r.subcategory_id=c.id) AS used
    FROM expense_categories c ORDER BY c.sort_order, c.id`).all();
  return { can_edit: user.role === ADM,
    categories: all.filter((c) => !c.parent_id).map((c) => ({ ...c, subs: all.filter((x) => x.parent_id === c.id) })) };
}
function saveCategory(db, user, catId, body) {
  admOnly(user);
  const cur = catId == null ? null : db.prepare('SELECT * FROM expense_categories WHERE id=?').get(id(catId, 'category'));
  if (catId != null && !cur) throw notFound('Category not found');
  const name_en = text(body.name_en, 'English name', 80, true), name_ar = text(body.name_ar, 'Arabic name', 80);
  let parent = cur ? cur.parent_id : null;
  if (!cur && body.parent_id !== undefined && body.parent_id !== '' && body.parent_id !== null) {
    const p = db.prepare('SELECT * FROM expense_categories WHERE id=?').get(id(body.parent_id, 'category'));
    if (!p || p.parent_id) throw bad('Choose a main category');
    parent = p.id;
  }
  if (db.prepare('SELECT 1 FROM expense_categories WHERE COALESCE(parent_id,0)=? AND name_en=? AND id<>?').get(parent || 0, name_en, cur?.id || 0)) throw conflict(`"${name_en}" already exists`);
  if (cur) {
    const active = body.active === undefined ? cur.active : body.active ? 1 : 0;
    db.prepare('UPDATE expense_categories SET name_en=?, name_ar=?, active=? WHERE id=?').run(name_en, name_ar, active, cur.id);
    audit(db, user, 'CATEGORY_CHANGED', 'expense_category', cur.id, `Expense category ${cur.name_en}${cur.name_en !== name_en ? ` → ${name_en}` : ''}${active !== cur.active ? (active ? ' (switched on)' : ' (switched off)') : ''}`);
    return { id: cur.id };
  }
  const order = db.prepare('SELECT COALESCE(MAX(sort_order),0)+1 n FROM expense_categories WHERE COALESCE(parent_id,0)=?').get(parent || 0).n;
  const nid = lastId(db.prepare('INSERT INTO expense_categories (parent_id, name_en, name_ar, sort_order) VALUES (?,?,?,?)').run(parent, name_en, name_ar, order));
  audit(db, user, 'CATEGORY_ADDED', 'expense_category', nid, `Expense category added: ${name_en}`);
  return { id: nid };
}

// ───────────────────────── cost centers ─────────────────────────
function listCostCenters(db, user, { search, status } = {}) {
  canSee(user);
  const q = String(search || '').trim().slice(0, 100);
  const rows = db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM recurring_payments r WHERE r.cost_center_id=c.id) AS used FROM cost_centers c
    WHERE (?1='' OR c.code LIKE '%'||?1||'%' OR c.name LIKE '%'||?1||'%' OR c.department LIKE '%'||?1||'%' OR c.branch LIKE '%'||?1||'%')
      AND (?2='all' OR c.active = CASE ?2 WHEN 'active' THEN 1 ELSE 0 END) ORDER BY c.code COLLATE NOCASE`).all(q, ['active', 'inactive'].includes(status) ? status : 'all');
  const counts = db.prepare('SELECT COUNT(*) AS total, COALESCE(SUM(active),0) AS active FROM cost_centers').get();
  return { cost_centers: rows, can_edit: user.role === ADM,
    summary: { ...counts, setup_pending: counts.total === 0, last_import: db.prepare('SELECT i.id, i.file_name, i.imported_at, u.name AS by_name FROM cost_center_imports i JOIN users u ON u.id=i.imported_by ORDER BY i.id DESC LIMIT 1').get() || null } };
}
// Codes come from the file and are never edited here; nothing is deleted.
function saveCostCenter(db, user, ccId, body) {
  admOnly(user);
  const cur = db.prepare('SELECT * FROM cost_centers WHERE id=?').get(id(ccId, 'cost center'));
  if (!cur) throw notFound('Cost center not found');
  if (body.code !== undefined && String(body.code) !== cur.code) throw bad('Cost center codes come from the imported file and cannot be changed');
  const next = { name: text(body.name ?? cur.name, 'Name', 200, true),
    department: body.department === undefined ? cur.department : text(body.department, 'Department', 200),
    branch: body.branch === undefined ? cur.branch : text(body.branch, 'Branch', 200),
    description: body.description === undefined ? cur.description : text(body.description, 'Description', 1000),
    active: body.active === undefined ? cur.active : body.active ? 1 : 0 };
  db.prepare('UPDATE cost_centers SET name=?, department=?, branch=?, description=?, active=?, updated_at=? WHERE id=?').run(next.name, next.department, next.branch, next.description, next.active, now(), cur.id);
  const changed = Object.keys(next).filter((k) => next[k] !== cur[k]);
  if (changed.length) audit(db, user, 'COST_CENTER_CHANGED', 'cost_center', cur.id, `Cost center ${cur.code}: ${changed.map((k) => (k === 'active' ? (next.active ? 'switched on' : 'switched off') : `${k} "${cur[k] ?? ''}" → "${next[k] ?? ''}"`)).join('; ')}`);
  return { ok: true };
}

const CC_FIELDS = ['name', 'department', 'branch', 'description'];
const STATUS_WORDS = { active: 1, yes: 1, y: 1, 1: 1, true: 1, 'نشط': 1, 'فعال': 1, 'نعم': 1, inactive: 0, no: 0, n: 0, 0: 0, false: 0, 'غير نشط': 0, 'غير فعال': 0, 'لا': 0 };
const MAX_IMPORT_ROWS = 3000;
// Checks every row of an uploaded file against the directory. Saves nothing.
function evaluateImport(db, rows) {
  if (!Array.isArray(rows) || !rows.length) throw bad('The file has no rows to import');
  if (rows.length > MAX_IMPORT_ROWS) throw bad(`The file has too many rows (at most ${MAX_IMPORT_ROWS})`);
  const existing = new Map(db.prepare('SELECT * FROM cost_centers').all().map((c) => [c.code.toLowerCase(), c]));
  const cell = (v) => (v === undefined || v === null ? undefined : typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');
  const seen = new Map();
  const out = rows.map((r, i) => {
    if (!r || typeof r !== 'object') throw bad('Invalid data');
    const o = { row_number: Number.isInteger(r.row_number) && r.row_number > 0 ? r.row_number : i + 1, code: cell(r.code) ?? '', name: (cell(r.name) ?? '').replace(/\s+/g, ' '), errors: [], changes: [], skip: r.skip === true };
    for (const f of ['department', 'branch', 'description']) { const v = cell(r[f]); o[f] = v === undefined ? undefined : v.replace(/\s+/g, ' '); }
    const st = cell(r.status);
    o.status = st === undefined || st === '' ? undefined : STATUS_WORDS[st.toLowerCase()];
    if (st && o.status === undefined) o.errors.push(`Status "${st.slice(0, 30)}" is not understood (use Active or Inactive)`);
    if (!o.code) o.errors.push('The code is missing');
    else if (o.code.length > 50) o.errors.push('The code is longer than 50 characters');
    if (!o.name) o.errors.push('The name is missing');
    else if (o.name.length > 200) o.errors.push('The name is longer than 200 characters');
    for (const [f, max] of [['department', 200], ['branch', 200], ['description', 1000]]) if (o[f] && o[f].length > max) o.errors.push(`The ${f} is too long`);
    if (o.code && !o.skip) { const k = o.code.toLowerCase(); (seen.get(k) || seen.set(k, []).get(k)).push(o); }
    return o;
  });
  for (const list of seen.values()) if (list.length > 1) for (const o of list) o.errors.push(`This code appears more than once in the file (rows ${list.map((x) => x.row_number).join(', ')})`);
  const summary = { total: out.length, created: 0, updated: 0, unchanged: 0, skipped: 0, rejected: 0 };
  for (const o of out) {
    const cur = o.code ? existing.get(o.code.toLowerCase()) : null;
    o.cost_center_id = cur?.id ?? null;
    if (o.skip) o.outcome = 'SKIPPED';
    else if (o.errors.length) o.outcome = 'REJECTED';
    else if (!cur) o.outcome = 'CREATED';
    else {
      // a column that was not in the file keeps what is on record; an empty cell clears it
      o.next = { name: o.name, active: o.status === undefined ? cur.active : o.status };
      for (const f of ['department', 'branch', 'description']) o.next[f] = o[f] === undefined ? cur[f] : o[f] || null;
      for (const f of [...CC_FIELDS, 'active']) if ((o.next[f] ?? null) !== (cur[f] ?? null)) o.changes.push({ field: f, from: cur[f], to: o.next[f] });
      o.outcome = o.changes.length ? 'UPDATED' : 'UNCHANGED';
    }
    summary[o.outcome.toLowerCase()]++;
  }
  return { rows: out, summary, not_in_file: [...existing.values()].filter((c) => !seen.has(c.code.toLowerCase())).length };
}
function importCostCenters(db, user, body) {
  admOnly(user);
  const file = text(body.file_name, 'File name', 200, true), sheet = text(body.sheet_name, 'Sheet', 100);
  const ev = evaluateImport(db, body.rows);
  if (body.confirm !== true) return { saved: false, ...ev };
  if (ev.summary.created + ev.summary.updated + ev.summary.unchanged === 0) throw bad('There are no valid rows to import');
  return db.tx(() => {
    const t = now(), s = ev.summary;
    const impId = lastId(db.prepare(`INSERT INTO cost_center_imports (file_name, sheet_name, total_rows, created_count, updated_count, unchanged_count, skipped_count, rejected_count, imported_by, imported_at)
      VALUES (?,?,?,?,?,?,?,?,?,?)`).run(file, sheet, s.total, s.created, s.updated, s.unchanged, s.skipped, s.rejected, user.id, t));
    const log = db.prepare('INSERT INTO cost_center_import_rows (import_id, row_number, code, name, outcome, message, cost_center_id) VALUES (?,?,?,?,?,?,?)');
    for (const r of ev.rows) {
      let cc = r.cost_center_id;
      if (r.outcome === 'CREATED') cc = lastId(db.prepare('INSERT INTO cost_centers (code, name, department, branch, description, active, created_import_id, updated_import_id, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .run(r.code, r.name, r.department || null, r.branch || null, r.description || null, r.status ?? 1, impId, impId, t, t));
      else if (r.outcome === 'UPDATED') db.prepare('UPDATE cost_centers SET name=?, department=?, branch=?, description=?, active=?, updated_import_id=?, updated_at=? WHERE id=?')
        .run(r.next.name, r.next.department, r.next.branch, r.next.description, r.next.active, impId, t, cc);
      const msg = r.errors.length ? r.errors.join('; ') : r.changes.length ? r.changes.map((c) => `${c.field}: "${c.from ?? ''}" → "${c.to ?? ''}"`).join('; ') : null;
      log.run(impId, r.row_number, r.code ? r.code.slice(0, 60) : null, r.name ? r.name.slice(0, 200) : null, r.outcome, msg ? msg.slice(0, 500) : null, cc);
    }
    audit(db, user, 'COST_CENTERS_IMPORTED', 'cost_center_import', impId, `Cost centers imported from ${file}: ${s.created} new, ${s.updated} updated, ${s.unchanged} unchanged, ${s.skipped} skipped, ${s.rejected} rejected`);
    return { saved: true, import_id: impId, summary: s };
  });
}
function listImports(db, user) {
  canSee(user);
  return db.prepare('SELECT i.*, u.name AS by_name FROM cost_center_imports i JOIN users u ON u.id=i.imported_by ORDER BY i.id DESC LIMIT 200').all();
}
function getImport(db, user, impId) {
  canSee(user);
  const imp = db.prepare('SELECT i.*, u.name AS by_name FROM cost_center_imports i JOIN users u ON u.id=i.imported_by WHERE i.id=?').get(id(impId, 'import'));
  if (!imp) throw notFound('Import not found');
  return { ...imp, rows: db.prepare('SELECT * FROM cost_center_import_rows WHERE import_id=? ORDER BY row_number, id').all(imp.id) };
}

// ───────────────────────── schedule arithmetic ─────────────────────────
const FREQ = { WEEKLY: ['day', 7], BIWEEKLY: ['day', 14], MONTHLY: ['month', 1], QUARTERLY: ['month', 3], SEMIANNUAL: ['month', 6], ANNUAL: ['month', 12] };
const METHODS = ['BANK_TRANSFER', 'SADAD', 'DIRECT_DEBIT', 'CHEQUE', 'CARD', 'CASH', 'OTHER'];
const step = (d) => (d.frequency !== 'CUSTOM' ? FREQ[d.frequency] : d.interval_unit === 'month' ? ['month', d.interval_count] : ['day', d.interval_count * (d.interval_unit === 'week' ? 7 : 1)]);
const iso = (y, m, day) => `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
// Months are always counted from the start date, so the 31st stays the 31st wherever the month has one
// (31 Jan → 28 Feb → 31 Mar), instead of drifting to the 28th for good.
function addMonths(d, n) {
  const [y, m, day] = d.split('-').map(Number);
  const t = y * 12 + (m - 1) + n, yy = Math.floor(t / 12), mm = t % 12;
  return iso(yy, mm + 1, Math.min(day, new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate()));
}
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const kth = (d, k) => { const [u, n] = step(d); return u === 'day' ? addDays(d.start_date, k * n) : addMonths(d.start_date, k * n); };
function scheduleBetween(d, from, to, max = 3000) {
  const end = d.end_date && d.end_date < to ? d.end_date : to;
  const [u, n] = step(d);
  let k = 0;
  if (from > d.start_date) {
    if (u === 'day') k = Math.ceil(daysBetween(d.start_date, from) / n);
    else { const [sy, sm] = d.start_date.split('-').map(Number), [fy, fm] = from.split('-').map(Number); k = Math.max(0, Math.floor(((fy - sy) * 12 + fm - sm) / n) - 1); }
  }
  const out = [];
  for (; out.length < max; k++) { const x = kth(d, k); if (x > end) break; if (x >= from) out.push(x); }
  return out;
}
function periodKey(d, date) {
  const [u, n] = step(d), y = date.slice(0, 4), m = Number(date.slice(5, 7));
  if (u === 'month' && n === 1) return date.slice(0, 7);
  if (u === 'month' && n === 3) return `${y}-Q${Math.ceil(m / 3)}`;
  if (u === 'month' && n === 6) return `${y}-H${m <= 6 ? 1 : 2}`;
  if (u === 'month' && n === 12) return y;
  return date;
}
const monthlyCommitment = (d) => { const [u, n] = step(d); return Math.round(u === 'month' ? d.expected_amount_h / n : (d.expected_amount_h * 30.4375) / n); };

// ───────────────────────── settings ─────────────────────────
const horizonDays = (db) => { const n = Number(meta(db, 'recurring.horizon_days')); return Number.isInteger(n) && n >= 35 && n <= 400 ? n : 60; };
function setHorizon(db, user, body) {
  admOnly(user);
  const n = Number(body.horizon_days);
  if (!Number.isInteger(n) || n < 35 || n > 400) throw bad('Choose between 35 and 400 days');
  db.prepare('INSERT INTO app_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('recurring.horizon_days', String(n));
  audit(db, user, 'SETTINGS_CHANGED', 'settings', null, `Recurring payments: due periods are created ${n} days ahead`);
  generateAll(db);
  return { horizon_days: n };
}

// ───────────────────────── occurrences: creation ─────────────────────────
function insertOccurrence(db, d, date, origin, amount_h = d.expected_amount_h, notes = null, modified = 0) {
  const r = db.prepare(`INSERT OR IGNORE INTO payment_occurrences (recurring_payment_id, origin, scheduled_date, period_key, due_date, expected_amount_h, notes, user_modified, created_at)
    VALUES (?,?,?,?,?,?,?,?,?)`).run(d.id, origin, date, periodKey(d, date), date, amount_h, notes, modified, now());
  if (!r.changes) return null;
  const oid = lastId(r);
  db.prepare('UPDATE payment_occurrences SET code=? WHERE id=?').run(`DUE-${String(oid).padStart(6, '0')}`, oid);
  return oid;
}
// Creates the due periods that are missing up to the planning horizon. Safe to run again and again.
function generateFor(db, d) {
  if (!d.active) return 0;
  let n = 0;
  for (const date of scheduleBetween(d, d.generate_from, addDays(today(), horizonDays(db)))) if (insertOccurrence(db, d, date, 'SCHEDULE')) n++;
  return n;
}
function generateAll(db) {
  let n = 0;
  for (const d of db.prepare('SELECT * FROM recurring_payments WHERE active=1').all()) n += generateFor(db, d);
  return n;
}
// Future periods nobody has touched: no payment, no bill amount, not edited, not cancelled.
const UNTOUCHED = `o.origin='SCHEDULE' AND o.user_modified=0 AND o.cancelled=0 AND o.actual_amount_h IS NULL AND NOT EXISTS (SELECT 1 FROM occurrence_payments p WHERE p.occurrence_id=o.id)`;
function refreshFuture(db, d) {
  const t = today();
  const keep = new Set(d.active ? scheduleBetween(d, d.generate_from > t ? d.generate_from : t, addDays(t, horizonDays(db))) : []);
  for (const o of db.prepare(`SELECT o.id, o.scheduled_date FROM payment_occurrences o WHERE o.recurring_payment_id=? AND o.scheduled_date>=? AND ${UNTOUCHED}`).all(d.id, t)) {
    if (keep.has(o.scheduled_date)) db.prepare('UPDATE payment_occurrences SET expected_amount_h=?, period_key=? WHERE id=?').run(d.expected_amount_h, periodKey(d, o.scheduled_date), o.id);
    else db.prepare('DELETE FROM payment_occurrences WHERE id=?').run(o.id);
  }
  return generateFor(db, d);
}
const hasHistory = (db, rid) => !!db.prepare(`SELECT 1 FROM payment_occurrences o WHERE o.recurring_payment_id=? AND (o.actual_amount_h IS NOT NULL OR EXISTS (SELECT 1 FROM occurrence_payments p WHERE p.occurrence_id=o.id)) LIMIT 1`).get(rid);

// ───────────────────────── occurrences: reading ─────────────────────────
const OCC_SELECT = `SELECT o.*, rp.code AS rp_code, rp.name, rp.payment_type, rp.payment_method, rp.frequency, rp.supplier_id, rp.active AS rp_active,
    COALESCE(s.supplier_name, rp.beneficiary) AS payee, c.name_en AS category_en, c.name_ar AS category_ar, cc.code AS cc_code, cc.name AS cc_name,
    COALESCE((SELECT SUM(p.amount_h) FROM occurrence_payments p WHERE p.occurrence_id=o.id AND p.reversed_at IS NULL),0) AS paid_h,
    (SELECT MAX(p.paid_date) FROM occurrence_payments p WHERE p.occurrence_id=o.id AND p.reversed_at IS NULL) AS last_paid
  FROM payment_occurrences o JOIN recurring_payments rp ON rp.id=o.recurring_payment_id
  JOIN expense_categories c ON c.id=rp.category_id LEFT JOIN suppliers s ON s.id=rp.supplier_id LEFT JOIN cost_centers cc ON cc.id=rp.cost_center_id`;
const DUE_SOON_DAYS = 7;
// What is payable is this period's real bill once it is entered; until then the expected amount.
// For a variable payment the expected amount is only an estimate.
function decorate(o, t = today()) {
  o.payable_h = o.actual_amount_h ?? o.expected_amount_h;
  o.estimated = o.payment_type === 'VARIABLE' && o.actual_amount_h == null;
  o.outstanding_h = o.cancelled ? 0 : Math.max(0, o.payable_h - o.paid_h);
  o.status = o.cancelled ? 'CANCELLED' : o.paid_h > 0 && o.paid_h >= o.payable_h ? 'PAID' : o.paid_h > 0 ? 'PARTIALLY_PAID'
    : o.due_date < t ? 'OVERDUE' : o.due_date <= addDays(t, DUE_SOON_DAYS) ? 'DUE' : 'UPCOMING';
  o.overdue = !o.cancelled && o.status !== 'PAID' && o.due_date < t;
  o.days_overdue = o.overdue ? daysBetween(o.due_date, t) : 0;
  return o;
}
const getOcc = (db, occId) => { const o = db.prepare(`${OCC_SELECT} WHERE o.id=?`).get(id(occId, 'due payment')); if (!o) throw notFound('Due payment not found'); return decorate(o); };

function listOccurrences(db, user, { view = 'OPEN', from, to, recurring_id, category_id } = {}) {
  canSee(user);
  const where = [], p = [];
  if (from) { where.push('o.due_date>=?'); p.push(reqDate(from, 'from')); }
  if (to) { where.push('o.due_date<=?'); p.push(reqDate(to, 'to')); }
  if (from && to && from > to) throw bad('"From" date must be on or before "To" date');
  if (recurring_id) { where.push('o.recurring_payment_id=?'); p.push(id(recurring_id, 'recurring payment')); }
  if (category_id) { where.push('rp.category_id=?'); p.push(id(category_id, 'category')); }
  const t = today();
  const all = db.prepare(`${OCC_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY o.due_date, o.id`).all(...p).map((o) => decorate(o, t));
  const v = ['OPEN', 'OVERDUE', 'PAID', 'CANCELLED', 'ALL'].includes(view) ? view : 'OPEN';
  const rows = all.filter((o) => (v === 'ALL' ? true : v === 'OPEN' ? !o.cancelled && o.status !== 'PAID' : v === 'OVERDUE' ? o.overdue : o.status === v));
  const open = all.filter((o) => !o.cancelled && o.status !== 'PAID');
  const sum = (list) => list.reduce((a, o) => a + o.outstanding_h, 0);
  const week = addDays(t, 6), month = addDays(t, 29);
  return { today: t, view: v, rows: rows.slice(0, 1000), can_edit: [ACC, CFO].includes(user.role), can_reverse: user.role === CFO,
    totals: { overdue_h: sum(open.filter((o) => o.overdue)), overdue: open.filter((o) => o.overdue).length,
      week_h: sum(open.filter((o) => !o.overdue && o.due_date <= week)), month_h: sum(open.filter((o) => !o.overdue && o.due_date <= month)), open_h: sum(open),
      estimates: open.filter((o) => o.estimated).length } };
}
function getOccurrence(db, user, occId) {
  canSee(user);
  const o = getOcc(db, occId);
  o.payments = db.prepare(`SELECT p.*, u.name AS by_name, r.name AS reversed_by_name FROM occurrence_payments p JOIN users u ON u.id=p.recorded_by LEFT JOIN users r ON r.id=p.reversed_by
    WHERE p.occurrence_id=? ORDER BY p.paid_date, p.id`).all(o.id);
  o.can_edit = [ACC, CFO].includes(user.role); o.can_reverse = user.role === CFO;
  return o;
}
// Open recurring payments for the payables calendar: everything overdue, and what falls due in the next 30 days.
function openForPayables(db, t = today()) {
  return db.prepare(`${OCC_SELECT} WHERE o.cancelled=0 AND o.due_date<=? ORDER BY o.due_date, o.id`).all(addDays(t, 30)).map((o) => decorate(o, t)).filter((o) => o.status !== 'PAID' && o.outstanding_h > 0);
}

// ───────────────────────── recurring payments register ─────────────────────────
const RP_SELECT = `SELECT rp.*, COALESCE(s.supplier_name, rp.beneficiary) AS payee, c.name_en AS category_en, c.name_ar AS category_ar, sc.name_en AS subcategory_en, sc.name_ar AS subcategory_ar,
    cc.code AS cc_code, cc.name AS cc_name, cc.active AS cc_active
  FROM recurring_payments rp JOIN expense_categories c ON c.id=rp.category_id LEFT JOIN expense_categories sc ON sc.id=rp.subcategory_id
  LEFT JOIN suppliers s ON s.id=rp.supplier_id LEFT JOIN cost_centers cc ON cc.id=rp.cost_center_id`;

function readDefinition(db, body, cur) {
  const f = {};
  f.name = text(body.name, 'Payment name', 120, true);
  const cat = db.prepare('SELECT * FROM expense_categories WHERE id=?').get(id(body.category_id, 'category'));
  if (!cat || cat.parent_id) throw bad('Choose a category');
  if (!cat.active && cat.id !== cur?.category_id) throw bad('This category is switched off');
  f.category_id = cat.id;
  f.subcategory_id = null;
  if (body.subcategory_id !== undefined && body.subcategory_id !== '' && body.subcategory_id !== null) {
    const sub = db.prepare('SELECT * FROM expense_categories WHERE id=?').get(id(body.subcategory_id, 'subcategory'));
    if (!sub || sub.parent_id !== cat.id) throw bad('The subcategory does not belong to this category');
    if (!sub.active && sub.id !== cur?.subcategory_id) throw bad('This subcategory is switched off');
    f.subcategory_id = sub.id;
  }
  f.supplier_id = null;
  if (body.supplier_id !== undefined && body.supplier_id !== '' && body.supplier_id !== null) {
    const sup = db.prepare('SELECT id, active FROM suppliers WHERE id=?').get(id(body.supplier_id, 'supplier'));
    if (!sup) throw bad('Choose a supplier from the list');
    if (!sup.active && sup.id !== cur?.supplier_id) throw bad('This supplier is switched off');
    f.supplier_id = sup.id;
  }
  f.beneficiary = f.supplier_id ? null : text(body.beneficiary, 'Paid to', 200);
  if (!f.supplier_id && !f.beneficiary) throw bad('Choose a supplier, or type who is paid');
  f.supplier_reference = text(body.supplier_reference, 'Reference', 100);
  f.description = text(body.description, 'Description', 500);
  f.payment_type = oneOf(body.payment_type, ['FIXED', 'VARIABLE'], 'payment type');
  f.frequency = oneOf(body.frequency, [...Object.keys(FREQ), 'CUSTOM'], 'frequency');
  f.interval_count = null; f.interval_unit = null;
  if (f.frequency === 'CUSTOM') {
    const n = Number(body.interval_count);
    if (!Number.isInteger(n) || n < 1 || n > 3650) throw bad('Enter how often it repeats (a whole number)');
    f.interval_count = n; f.interval_unit = oneOf(body.interval_unit, ['day', 'week', 'month'], 'interval');
  }
  const amount = money(body.expected_amount, 'expected amount');
  if (f.payment_type === 'FIXED' && !amount) throw bad('Enter the amount of this fixed payment');
  f.expected_amount_h = amount ?? 0;
  f.start_date = reqDate(body.start_date, 'start date');
  if (f.start_date < '2000-01-01' || f.start_date > addDays(today(), 3660)) throw bad('The start date is out of range');
  f.end_date = body.end_date ? reqDate(body.end_date, 'end date') : null;
  if (f.end_date && f.end_date < f.start_date) throw bad('The end date is before the start date');
  f.cost_center_id = null;
  if (body.cost_center_id !== undefined && body.cost_center_id !== '' && body.cost_center_id !== null) {
    const cc = db.prepare('SELECT id, code, active FROM cost_centers WHERE id=?').get(id(body.cost_center_id, 'cost center'));
    if (!cc) throw bad('Choose a cost center from the imported list');
    if (!cc.active && cc.id !== cur?.cost_center_id) throw bad(`Cost center ${cc.code} is switched off`);
    f.cost_center_id = cc.id;
  }
  f.payment_method = oneOf(body.payment_method, METHODS, 'payment method');
  f.notes = text(body.notes, 'Notes', 1000);
  return f;
}
const DEF_FIELDS = ['name', 'category_id', 'subcategory_id', 'supplier_id', 'beneficiary', 'supplier_reference', 'description', 'payment_type', 'frequency', 'interval_count', 'interval_unit',
  'expected_amount_h', 'start_date', 'end_date', 'cost_center_id', 'payment_method', 'notes'];
const SCHEDULE_FIELDS = ['frequency', 'interval_count', 'interval_unit', 'start_date'];

function listRecurring(db, user, { status = 'active', category_id, search } = {}) {
  canSee(user);
  const where = [], p = [];
  if (status === 'active' || status === 'inactive') where.push(`rp.active=${status === 'active' ? 1 : 0}`);
  if (category_id) { where.push('rp.category_id=?'); p.push(id(category_id, 'category')); }
  const q = String(search || '').trim().slice(0, 100);
  if (q) { where.push("(rp.name LIKE '%'||?||'%' OR rp.code LIKE '%'||?||'%' OR COALESCE(s.supplier_name, rp.beneficiary) LIKE '%'||?||'%')"); p.push(q, q, q); }
  const t = today();
  const occ = new Map();
  for (const o of db.prepare(OCC_SELECT).all().map((x) => decorate(x, t))) (occ.get(o.recurring_payment_id) || occ.set(o.recurring_payment_id, []).get(o.recurring_payment_id)).push(o);
  const rows = db.prepare(`${RP_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY rp.active DESC, rp.name COLLATE NOCASE`).all(...p).map((d) => {
    const list = occ.get(d.id) || [], open = list.filter((o) => !o.cancelled && o.status !== 'PAID');
    return { ...d, monthly_h: monthlyCommitment(d), next_due: open.length ? open.reduce((a, o) => (o.due_date < a ? o.due_date : a), '9999') : null,
      last_paid: list.reduce((a, o) => (o.last_paid && (!a || o.last_paid > a) ? o.last_paid : a), null),
      overdue: open.filter((o) => o.overdue).length, overdue_h: open.filter((o) => o.overdue).reduce((a, o) => a + o.outstanding_h, 0) };
  });
  const active = db.prepare('SELECT * FROM recurring_payments WHERE active=1').all();
  return { today: t, rows, can_edit: [ACC, CFO].includes(user.role),
    summary: { active: active.length, inactive: db.prepare('SELECT COUNT(*) n FROM recurring_payments WHERE active=0').get().n,
      monthly_h: active.reduce((a, d) => a + monthlyCommitment(d), 0), annual_h: active.reduce((a, d) => a + monthlyCommitment(d) * 12, 0),
      variable: active.filter((d) => d.payment_type === 'VARIABLE').length, cost_centers: db.prepare('SELECT COUNT(*) n FROM cost_centers WHERE active=1').get().n } };
}
function recurringOptions(db, user) {
  canSee(user);
  return { suppliers: db.prepare('SELECT id, supplier_name FROM suppliers WHERE active=1 ORDER BY supplier_name').all(),
    categories: listCategories(db, user).categories,
    cost_centers: db.prepare('SELECT id, code, name, department, branch FROM cost_centers WHERE active=1 ORDER BY code COLLATE NOCASE').all(),
    methods: METHODS, horizon_days: horizonDays(db) };
}
function getRecurring(db, user, rid) {
  canSee(user);
  const d = db.prepare(`${RP_SELECT} WHERE rp.id=?`).get(id(rid, 'recurring payment'));
  if (!d) throw notFound('Recurring payment not found');
  const t = today();
  d.monthly_h = monthlyCommitment(d);
  d.occurrences = db.prepare(`${OCC_SELECT} WHERE o.recurring_payment_id=? ORDER BY o.due_date DESC, o.id DESC`).all(d.id).map((o) => decorate(o, t));
  d.schedule_locked = hasHistory(db, d.id);
  d.upcoming_dates = d.active ? scheduleBetween(d, t, addDays(t, 366 * 3), 6) : [];
  d.can_edit = [ACC, CFO].includes(user.role); d.can_reverse = user.role === CFO;
  d.today = t;
  return d;
}
function createRecurring(db, user, body) {
  finOnly(user);
  return db.tx(() => {
    const f = readDefinition(db, body, null);
    const t = today(), ts = now();
    // Past periods are created only when asked for (to enter history); otherwise it starts from today.
    const generate_from = body.backfill === true || body.backfill === 'on' || f.start_date >= t ? f.start_date : t;
    if (generate_from < addDays(t, -366 * 3)) throw bad('Past periods can be created for at most 3 years back');
    const rid = lastId(db.prepare(`INSERT INTO recurring_payments (${DEF_FIELDS.join(', ')}, generate_from, created_by, created_at, updated_at) VALUES (${DEF_FIELDS.map(() => '?').join(',')},?,?,?,?)`)
      .run(...DEF_FIELDS.map((k) => f[k]), generate_from, user.id, ts, ts));
    const code = `RP-${String(rid).padStart(4, '0')}`;
    db.prepare('UPDATE recurring_payments SET code=? WHERE id=?').run(code, rid);
    const made = generateFor(db, { ...f, id: rid, active: 1, generate_from });
    audit(db, user, 'RECURRING_ADDED', 'recurring_payment', rid, `Recurring payment ${code} ${f.name}: ${f.payment_type === 'FIXED' ? 'fixed' : 'variable'}, ${f.frequency.toLowerCase()}, SAR ${sar(f.expected_amount_h)} from ${f.start_date}; ${made} due period(s) created`);
    return { id: rid, code, occurrences_created: made };
  });
}
function updateRecurring(db, user, rid, body) {
  finOnly(user);
  return db.tx(() => {
    const cur = db.prepare('SELECT * FROM recurring_payments WHERE id=?').get(id(rid, 'recurring payment'));
    if (!cur) throw notFound('Recurring payment not found');
    const f = readDefinition(db, body, cur);
    const changed = DEF_FIELDS.filter((k) => (f[k] ?? null) !== (cur[k] ?? null));
    if (changed.some((k) => SCHEDULE_FIELDS.includes(k)) && hasHistory(db, cur.id)) throw conflict('Payments are already recorded against this schedule, so its start date and frequency cannot change. Switch it off and add a new recurring payment instead.');
    if (!changed.length) return { id: cur.id, changed: 0 };
    let generate_from = cur.generate_from;
    if (changed.includes('start_date')) { const t = today(); generate_from = f.start_date >= t || cur.generate_from === cur.start_date ? f.start_date : t; }
    db.prepare(`UPDATE recurring_payments SET ${DEF_FIELDS.map((k) => `${k}=?`).join(', ')}, generate_from=?, updated_at=? WHERE id=?`).run(...DEF_FIELDS.map((k) => f[k]), generate_from, now(), cur.id);
    refreshFuture(db, { ...cur, ...f, generate_from });
    const show = (k, v) => (k === 'expected_amount_h' ? `SAR ${sar(v)}` : v ?? '—');
    audit(db, user, 'RECURRING_CHANGED', 'recurring_payment', cur.id, `Recurring payment ${cur.code}: ${changed.map((k) => `${k.replace(/_h$|_id$/, '').replace(/_/g, ' ')} ${show(k, cur[k])} → ${show(k, f[k])}`).join('; ')}`,
      { before: Object.fromEntries(changed.map((k) => [k, cur[k]])), after: Object.fromEntries(changed.map((k) => [k, f[k]])) });
    return { id: cur.id, changed: changed.length };
  });
}
// Switching off keeps every past period and payment; only future periods nobody touched are removed.
function setRecurringActive(db, user, rid, body) {
  finOnly(user);
  return db.tx(() => {
    const cur = db.prepare('SELECT * FROM recurring_payments WHERE id=?').get(id(rid, 'recurring payment'));
    if (!cur) throw notFound('Recurring payment not found');
    const active = body.active ? 1 : 0;
    if (active === cur.active) return { id: cur.id, active };
    if (!active) {
      const reason = text(body.reason, 'Reason', 300, true);
      db.prepare('UPDATE recurring_payments SET active=0, deactivated_at=?, deactivated_by=?, deactivate_reason=?, updated_at=? WHERE id=?').run(now(), user.id, reason, now(), cur.id);
      refreshFuture(db, { ...cur, active: 0 });
      audit(db, user, 'RECURRING_OFF', 'recurring_payment', cur.id, `Recurring payment ${cur.code} ${cur.name} switched off: ${reason}`);
    } else {
      const t = today();
      const generate_from = cur.generate_from > t ? cur.generate_from : t;
      db.prepare('UPDATE recurring_payments SET active=1, deactivated_at=NULL, deactivated_by=NULL, deactivate_reason=NULL, generate_from=?, updated_at=? WHERE id=?').run(generate_from, now(), cur.id);
      generateFor(db, { ...cur, active: 1, generate_from });
      audit(db, user, 'RECURRING_ON', 'recurring_payment', cur.id, `Recurring payment ${cur.code} ${cur.name} switched on again`);
    }
    return { id: cur.id, active };
  });
}

// ───────────────────────── occurrences: changes ─────────────────────────
function addOccurrence(db, user, rid, body) {
  finOnly(user);
  return db.tx(() => {
    const d = db.prepare('SELECT * FROM recurring_payments WHERE id=?').get(id(rid, 'recurring payment'));
    if (!d) throw notFound('Recurring payment not found');
    const due = reqDate(body.due_date, 'due date');
    const t = today();
    if (due < addDays(t, -366 * 3) || due > addDays(t, 366 * 2)) throw bad('The due date is out of range');
    const amount = money(body.expected_amount, 'amount') ?? d.expected_amount_h;
    const oid = insertOccurrence(db, d, due, 'MANUAL', amount, text(body.notes, 'Notes', 500), 1);
    if (!oid) throw conflict('This recurring payment already has a due payment on that date');
    const o = getOcc(db, oid);
    audit(db, user, 'DUE_PAYMENT_ADDED', 'payment_occurrence', oid, `${o.code} added by hand for ${d.code} ${d.name}: due ${due}, SAR ${sar(amount)}`);
    return { id: oid, code: o.code };
  });
}
function updateOccurrence(db, user, occId, body) {
  finOnly(user);
  return db.tx(() => {
    const o = getOcc(db, occId);
    if (o.cancelled) throw conflict('This due payment is cancelled');
    const next = { due_date: body.due_date === undefined ? o.due_date : reqDate(body.due_date, 'due date'),
      expected_amount_h: body.expected_amount === undefined ? o.expected_amount_h : money(body.expected_amount, 'expected amount') ?? 0,
      actual_amount_h: body.actual_amount === undefined ? o.actual_amount_h : money(body.actual_amount, 'bill amount'),
      notes: body.notes === undefined ? o.notes : text(body.notes, 'Notes', 500) };
    const t = today();
    if (next.due_date !== o.due_date && (next.due_date < addDays(t, -366 * 3) || next.due_date > addDays(t, 366 * 2))) throw bad('The due date is out of range');
    const payable = next.actual_amount_h ?? next.expected_amount_h;
    if (o.paid_h > payable) throw conflict(`SAR ${sar(o.paid_h)} is already paid against this period, so the amount cannot be lower than that`);
    const changed = Object.keys(next).filter((k) => (next[k] ?? null) !== (o[k] ?? null));
    if (!changed.length) return { id: o.id, changed: 0 };
    db.prepare('UPDATE payment_occurrences SET due_date=?, expected_amount_h=?, actual_amount_h=?, notes=?, user_modified=1 WHERE id=?').run(next.due_date, next.expected_amount_h, next.actual_amount_h, next.notes, o.id);
    const show = (k, v) => (v == null ? '—' : k.endsWith('_h') ? `SAR ${sar(v)}` : v);
    audit(db, user, 'DUE_PAYMENT_CHANGED', 'payment_occurrence', o.id, `${o.code} (${o.name}): ${changed.map((k) => `${{ due_date: 'due date', expected_amount_h: 'expected amount', actual_amount_h: 'bill amount', notes: 'notes' }[k]} ${show(k, o[k])} → ${show(k, next[k])}`).join('; ')}`);
    return { id: o.id, changed: changed.length };
  });
}
function cancelOccurrence(db, user, occId, body) {
  finOnly(user);
  return db.tx(() => {
    const o = getOcc(db, occId);
    if (body.restore === true) {
      if (!o.cancelled) return { id: o.id };
      db.prepare('UPDATE payment_occurrences SET cancelled=0, cancel_reason=NULL, cancelled_by=NULL, cancelled_at=NULL, user_modified=1 WHERE id=?').run(o.id);
      audit(db, user, 'DUE_PAYMENT_RESTORED', 'payment_occurrence', o.id, `${o.code} (${o.name}) restored`);
      return { id: o.id };
    }
    if (o.cancelled) throw conflict('This due payment is already cancelled');
    if (o.paid_h > 0) throw conflict('Money is already paid against this period. Reverse the payment first.');
    const reason = text(body.reason, 'Reason', 300, true);
    db.prepare('UPDATE payment_occurrences SET cancelled=1, cancel_reason=?, cancelled_by=?, cancelled_at=?, user_modified=1 WHERE id=?').run(reason, user.id, now(), o.id);
    audit(db, user, 'DUE_PAYMENT_CANCELLED', 'payment_occurrence', o.id, `${o.code} (${o.name}, due ${o.due_date}) cancelled: ${reason}`);
    return { id: o.id };
  });
}
// A period is paid only when the money recorded equals what is payable. Part payments add up.
function recordPayment(db, user, occId, body) {
  finOnly(user);
  return db.tx(() => {
    const o = getOcc(db, occId);
    if (o.cancelled) throw conflict('This due payment is cancelled');
    if (o.estimated) throw conflict('Enter this period’s bill amount first — the expected amount of a variable payment is only an estimate');
    const amount = money(body.amount, 'amount');
    if (!amount) throw bad('Enter the amount paid');
    if (o.outstanding_h <= 0) throw conflict('This due payment is already paid in full');
    if (amount > o.outstanding_h) throw conflict(`Only SAR ${sar(o.outstanding_h)} is still to pay for this period`);
    const paid = reqDate(body.paid_date, 'payment date');
    if (paid > today()) throw bad('The payment date cannot be in the future');
    if (paid < addDays(today(), -366 * 3)) throw bad('The payment date is too far back');
    const method = oneOf(body.method || o.payment_method, METHODS, 'payment method');
    const pid = lastId(db.prepare('INSERT INTO occurrence_payments (occurrence_id, paid_date, amount_h, method, reference, note, recorded_by, recorded_at) VALUES (?,?,?,?,?,?,?,?)')
      .run(o.id, paid, amount, method, text(body.reference, 'Reference', 100), text(body.note, 'Note', 300), user.id, now()));
    const left = o.outstanding_h - amount;
    audit(db, user, 'DUE_PAYMENT_PAID', 'payment_occurrence', o.id, `${o.code} (${o.name}): SAR ${sar(amount)} paid on ${paid}${left ? `, SAR ${sar(left)} still to pay` : ' — paid in full'}`);
    return { id: pid, outstanding_h: left, status: left ? 'PARTIALLY_PAID' : 'PAID' };
  });
}
function reversePayment(db, user, payId, body) {
  if (user.role !== CFO) throw new AppError(403, 'Only the CFO can reverse a payment');
  return db.tx(() => {
    const p = db.prepare('SELECT * FROM occurrence_payments WHERE id=?').get(id(payId, 'payment'));
    if (!p) throw notFound('Payment not found');
    if (p.reversed_at) throw conflict('This payment is already reversed');
    const reason = text(body.reason, 'Reason', 300, true);
    db.prepare('UPDATE occurrence_payments SET reversed_at=?, reversed_by=?, reverse_reason=? WHERE id=?').run(now(), user.id, reason, p.id);
    const o = getOcc(db, p.occurrence_id);
    audit(db, user, 'DUE_PAYMENT_REVERSED', 'payment_occurrence', o.id, `${o.code} (${o.name}): payment of SAR ${sar(p.amount_h)} on ${p.paid_date} reversed: ${reason}`);
    return { id: p.id };
  });
}

module.exports = {
  listCategories, saveCategory, listCostCenters, saveCostCenter, importCostCenters, listImports, getImport,
  listRecurring, recurringOptions, getRecurring, createRecurring, updateRecurring, setRecurringActive,
  listOccurrences, getOccurrence, addOccurrence, updateOccurrence, cancelOccurrence, recordPayment, reversePayment,
  generateAll, openForPayables, horizonDays, setHorizon, scheduleBetween, periodKey, addMonths, METHODS,
};
