'use strict';
// Petty cash: a box of cash at a branch or at head office.
//   • Accounts top a box up from a bank or cash account, and take money back.
//   • A branch records what it spent from its own box, with the receipt number; accounts post it (or return it with a reason).
//     What accounts record themselves is posted at once.
//   • Counting the box books any shortage or extra cash automatically.
// Nothing is deleted: a mistake is cancelled with a reason and stays on record. Every posted movement is in the books.
const S = require('./services');

const { AppError, bad, notFound, conflict, id, money, reqDate, audit, now, today } = S;
const ACC = 'ACCOUNTANT', CFO = 'CFO', ADM = 'ADMIN', BR = 'BRANCH';
const str = (v, max) => (v === undefined || v === null ? null : String(v).trim().slice(0, max) || null);
const sar = (h) => (h / 100).toFixed(2);
const KINDS = ['TOPUP', 'EXPENSE', 'COUNT', 'RETURN'];

function canSeeBox(user, box) {
  if ([ACC, CFO, ADM].includes(user.role)) return true;
  return user.role === BR && box.branch_id === user.branch_id;
}
function seeAll(user) { if (![ACC, CFO, ADM, BR].includes(user.role)) throw new AppError(403, 'No access to petty cash'); }

// What the books say a box holds: posted top-ups less posted spending and money taken back, plus count differences.
function balances(db, upTo = null) {
  const m = new Map();
  for (const r of db.prepare(`SELECT box_id, kind, amount_h, book_h FROM pc_moves WHERE status='POSTED' ${upTo ? 'AND move_date<=?' : ''}`).all(...(upTo ? [upTo] : []))) {
    const d = r.kind === 'TOPUP' ? r.amount_h : r.kind === 'COUNT' ? r.amount_h - (r.book_h ?? r.amount_h) : -r.amount_h;
    m.set(r.box_id, (m.get(r.box_id) || 0) + d);
  }
  return m;
}
function bookOf(db, boxId, date, exceptId = 0) {
  return db.prepare(`SELECT kind, amount_h, book_h FROM pc_moves WHERE box_id=? AND status='POSTED' AND move_date<=? AND id<>?`).all(boxId, date, exceptId)
    .reduce((s, r) => s + (r.kind === 'TOPUP' ? r.amount_h : r.kind === 'COUNT' ? r.amount_h - (r.book_h ?? r.amount_h) : -r.amount_h), 0);
}

function listBoxes(db, user) {
  seeAll(user);
  const bal = balances(db);
  const pend = new Map(db.prepare("SELECT box_id, COUNT(*) n, SUM(CASE WHEN kind='EXPENSE' THEN amount_h ELSE 0 END) s FROM pc_moves WHERE status='PENDING' GROUP BY box_id").all().map((r) => [r.box_id, r]));
  return db.prepare('SELECT b.*, br.branch_name FROM pc_boxes b LEFT JOIN branches br ON br.id=b.branch_id ORDER BY b.active DESC, b.name').all()
    .filter((b) => canSeeBox(user, b))
    .map((b) => ({ ...b, balance_h: bal.get(b.id) || 0, pending: pend.get(b.id)?.n || 0, pending_h: pend.get(b.id)?.s || 0,
      low: b.active && b.low_h > 0 && (bal.get(b.id) || 0) < b.low_h, topup_needed_h: Math.max(0, b.float_h - (bal.get(b.id) || 0)) }));
}
function saveBox(db, user, boxId, body) {
  if (user.role !== ACC) throw new AppError(403, 'Only accounts can set up petty cash boxes');
  const name = str(body.name, 80);
  if (!name) throw bad('Enter a name for the box');
  const branch = body.branch_id ? id(body.branch_id, 'branch') : null;
  if (branch && !db.prepare('SELECT 1 FROM branches WHERE id=?').get(branch)) throw bad('Branch not found');
  const float = money(body.float, 'usual amount') ?? 0, low = money(body.low, 'reminder level') ?? 0;
  return db.tx(() => {
    if (boxId) {
      const b = db.prepare('SELECT * FROM pc_boxes WHERE id=?').get(id(boxId, 'box'));
      if (!b) throw notFound('Box not found');
      if (db.prepare('SELECT 1 FROM pc_boxes WHERE name=? AND id<>?').get(name, b.id)) throw conflict('Another box has this name');
      const active = body.active === undefined ? b.active : body.active ? 1 : 0;
      if (!active && (balances(db).get(b.id) || 0) !== 0) throw conflict('Take the cash back (or count it) before switching the box off: the books say it still holds money');
      db.prepare('UPDATE pc_boxes SET name=?, branch_id=?, float_h=?, low_h=?, active=? WHERE id=?').run(name, branch, float, low, active, b.id);
      audit(db, user, 'PETTY_BOX_UPDATED', 'pc_box', b.id, `Petty cash box ${name} updated`);
      return { id: b.id };
    }
    if (db.prepare('SELECT 1 FROM pc_boxes WHERE name=?').get(name)) throw conflict('Another box has this name');
    const nid = Number(db.prepare('INSERT INTO pc_boxes (name, branch_id, float_h, low_h, created_by, created_at) VALUES (?,?,?,?,?,?)').run(name, branch, float, low, user.id, now()).lastInsertRowid);
    audit(db, user, 'PETTY_BOX_CREATED', 'pc_box', nid, `Petty cash box ${name} added`);
    return { id: nid };
  });
}

function nextCode(db) {
  const y = today().slice(0, 4);
  const last = db.prepare('SELECT code FROM pc_moves WHERE code LIKE ? ORDER BY id DESC LIMIT 1').get(`PC-${y}-%`);
  return `PC-${y}-${String(last ? Number(last.code.split('-')[2]) + 1 : 1).padStart(4, '0')}`;
}
const MOVE_SELECT = `SELECT m.*, b.name AS box_name, b.branch_id, br.branch_name, c.name_en AS category_en, c.name_ar AS category_ar, a.code AS account_code, a.name_en AS account_en, a.name_ar AS account_ar,
    uc.name AS created_by_name, ud.name AS decided_by_name
  FROM pc_moves m JOIN pc_boxes b ON b.id=m.box_id LEFT JOIN branches br ON br.id=b.branch_id LEFT JOIN expense_categories c ON c.id=m.category_id
  LEFT JOIN gl_accounts a ON a.id=m.account_id LEFT JOIN users uc ON uc.id=m.created_by LEFT JOIN users ud ON ud.id=m.decided_by`;

function listMoves(db, user, { box_id, status, from, to } = {}) {
  seeAll(user);
  const w = [], p = [];
  if (box_id) { w.push('m.box_id=?'); p.push(id(box_id, 'box')); }
  if (status) { w.push('m.status=?'); p.push(String(status)); }
  if (from) { w.push('m.move_date>=?'); p.push(reqDate(from, 'from')); }
  if (to) { w.push('m.move_date<=?'); p.push(reqDate(to, 'to')); }
  if (user.role === BR) { w.push('b.branch_id=?'); p.push(user.branch_id); }
  return db.prepare(`${MOVE_SELECT} ${w.length ? `WHERE ${w.join(' AND ')}` : ''} ORDER BY m.move_date DESC, m.id DESC LIMIT 500`).all(...p);
}

function addMove(db, user, body) {
  if (![ACC, BR].includes(user.role)) throw new AppError(403, 'Only accounts or the branch can record petty cash');
  const kind = KINDS.includes(body.kind) ? body.kind : null;
  if (!kind) throw bad('Choose what happened');
  if (user.role === BR && !['EXPENSE', 'COUNT'].includes(kind)) throw new AppError(403, 'Branches record spending and counts; accounts top boxes up');
  const box = db.prepare('SELECT * FROM pc_boxes WHERE id=?').get(id(body.box_id, 'box'));
  if (!box || !canSeeBox(user, box)) throw notFound('Box not found');
  if (!box.active) throw conflict('This box is switched off');
  const date = reqDate(body.date || today(), 'date');
  if (date > today()) throw bad('The date cannot be in the future');
  S.assertOpen(db, date);
  const amount = money(body.amount, 'amount');
  if (amount == null || (kind !== 'COUNT' && amount <= 0)) throw bad('Enter the amount');
  let vat = 0, category = null, account = null, description = str(body.description, 200);
  if (kind === 'EXPENSE') {
    vat = money(body.vat, 'VAT') ?? 0;
    if (vat > amount) throw bad('The VAT cannot be more than the amount');
    if (!description) throw bad('Say what was bought');
    if (body.account_id && user.role === ACC) {
      account = id(body.account_id, 'account');
      const a = db.prepare('SELECT type, active FROM gl_accounts WHERE id=?').get(account);
      if (!a || !a.active || !['EXPENSE', 'COST', 'ASSET'].includes(a.type)) throw bad('Choose an expense account');
    } else {
      category = id(body.category_id, 'expense category');
      if (!db.prepare('SELECT 1 FROM expense_categories WHERE id=? AND active=1').get(category)) throw bad('Expense category not found');
    }
  }
  if (kind === 'TOPUP' || kind === 'RETURN') {
    account = id(body.account_id, 'bank or cash account');
    const a = db.prepare('SELECT grp, active, sys_key FROM gl_accounts WHERE id=?').get(account);
    if (!a || !a.active || a.grp !== 'CASH' || a.sys_key === `PETTY:${box.id}`) throw bad('Choose the bank or cash account the money came from or went back to');
    if (kind === 'RETURN' && amount > bookOf(db, box.id, date)) throw conflict('The books say the box holds less than that');
  }
  const posted = user.role === ACC;
  return db.tx(() => {
    const code = nextCode(db);
    const book = kind === 'COUNT' && posted ? bookOf(db, box.id, date) : null;
    const mid = Number(db.prepare(`INSERT INTO pc_moves (code, box_id, kind, move_date, amount_h, vat_h, category_id, account_id, description, receipt_no, supplier_vat_no, book_h, status, created_by, created_at, decided_by, decided_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(code, box.id, kind, date, amount, vat, category, account, description, str(body.receipt_no, 60), str(body.supplier_vat_no, 20), book,
      posted ? 'POSTED' : 'PENDING', user.id, now(), posted ? user.id : null, posted ? now() : null).lastInsertRowid);
    audit(db, user, posted ? 'PETTY_POSTED' : 'PETTY_SENT', 'pc_move', mid, `${code} ${kind.toLowerCase()} SAR ${sar(amount)} — ${box.name}`);
    if (!posted) {
      try { require('./notify').notify(db, require('./notify').roleUsers(db, ACC), { kind: 'REQUEST', title: `Petty cash ${code} is waiting for you`, body: 'Open it in Petty cash to post it.', link: '#/petty' }, user); } catch { /* best effort */ }
    }
    return db.prepare(`${MOVE_SELECT} WHERE m.id=?`).get(mid);
  });
}
function decideMove(db, user, moveId, { approve, note }) {
  if (user.role !== ACC) throw new AppError(403, 'Only accounts can post petty cash');
  return db.tx(() => {
    const m = db.prepare('SELECT * FROM pc_moves WHERE id=?').get(id(moveId, 'record'));
    if (!m) throw notFound('Record not found');
    if (m.status !== 'PENDING') throw conflict('Only a record waiting for accounts can be decided');
    if (approve) {
      S.assertOpen(db, m.move_date);
      const book = m.kind === 'COUNT' ? bookOf(db, m.box_id, m.move_date, m.id) : null;
      db.prepare("UPDATE pc_moves SET status='POSTED', book_h=?, decided_by=?, decided_at=?, decision_note=? WHERE id=?").run(book, user.id, now(), str(note, 200), m.id);
      audit(db, user, 'PETTY_POSTED', 'pc_move', m.id, `${m.code} posted`);
    } else {
      const why = str(note, 200);
      if (!why) throw bad('Say why it is returned');
      db.prepare("UPDATE pc_moves SET status='RETURNED', decided_by=?, decided_at=?, decision_note=? WHERE id=?").run(user.id, now(), why, m.id);
      audit(db, user, 'PETTY_RETURNED', 'pc_move', m.id, `${m.code} returned: ${why}`);
    }
    try { require('./notify').notify(db, [m.created_by], { kind: 'REQUEST_DONE', title: `Petty cash ${m.code} was ${approve ? 'posted' : 'returned'}`, link: '#/petty' }, user); } catch { /* best effort */ }
    return db.prepare(`${MOVE_SELECT} WHERE m.id=?`).get(m.id);
  });
}
// Waiting or returned: the person who wrote it, or accounts. Posted: only the CFO, with a reason (it leaves the books).
function cancelMove(db, user, moveId, { reason }) {
  return db.tx(() => {
    const m = db.prepare('SELECT m.*, b.branch_id FROM pc_moves m JOIN pc_boxes b ON b.id=m.box_id WHERE m.id=?').get(id(moveId, 'record'));
    if (!m) throw notFound('Record not found');
    const why = str(reason, 200);
    if (!why) throw bad('Say why it is cancelled');
    if (m.status === 'CANCELLED') throw conflict('Already cancelled');
    if (m.status === 'POSTED') { if (user.role !== CFO) throw new AppError(403, 'Only the CFO can cancel a posted record'); S.assertOpen(db, m.move_date); }
    else if (!(user.role === ACC || (user.role === BR && m.created_by === user.id))) throw new AppError(403, 'You cannot cancel this');
    db.prepare("UPDATE pc_moves SET status='CANCELLED', decided_by=?, decided_at=?, decision_note=? WHERE id=?").run(user.id, now(), why, m.id);
    audit(db, user, 'PETTY_CANCELLED', 'pc_move', m.id, `${m.code} cancelled: ${why}`);
    return { ok: true };
  });
}

function glEntries(ctx) {
  const { db } = ctx;
  for (const m of db.prepare("SELECT m.*, b.name AS box_name, b.branch_id FROM pc_moves m JOIN pc_boxes b ON b.id=m.box_id WHERE m.status='POSTED'").all()) {
    const box = ctx.acc(`PETTY:${m.box_id}`), b = m.branch_id;
    let lines;
    if (m.kind === 'TOPUP') lines = [{ a: box, v: m.amount_h }, { a: m.account_id, v: -m.amount_h }];
    else if (m.kind === 'RETURN') lines = [{ a: m.account_id, v: m.amount_h }, { a: box, v: -m.amount_h }];
    else if (m.kind === 'EXPENSE') {
      const exp = m.account_id || ctx.expAccount(m.category_id);
      lines = [{ a: exp, v: m.amount_h - m.vat_h, b }, { a: box, v: -m.amount_h }];
      if (m.vat_h) lines.push({ a: ctx.acc('VAT_INPUT'), v: m.vat_h, vb: 'PURCHASES', base: m.amount_h - m.vat_h });
    } else {
      const diff = m.amount_h - (m.book_h ?? m.amount_h);
      lines = [{ a: box, v: diff }, { a: ctx.acc('CASH_DIFF'), v: -diff, b }];
    }
    ctx.add({ source: `PC:${m.id}`, date: m.move_date, ref: m.code, memo: `Petty cash ${m.box_name}: ${m.kind === 'COUNT' ? 'count' : m.kind === 'TOPUP' ? 'topped up' : m.kind === 'RETURN' ? 'money taken back' : m.description || 'spent'}`, lines });
  }
}

module.exports = { listBoxes, saveBox, listMoves, addMove, decideMove, cancelMove, balances, glEntries };
