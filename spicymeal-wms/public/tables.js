'use strict';
/* SpicyMeal ERP — tables that answer back, on every screen, without any work in the screens themselves.
   - Click a column heading to sort by it (again: the other way round; a third time: back to the first
     order). Words and codes sort A–Z first; amounts and dates biggest / newest first. The order stays
     when the screen refreshes itself, and is forgotten when you open another screen.
   - Long tables get a "Find in this table" box that hides the rows that do not match, and says how
     many rows are shown. Total rows are hidden while you search (they would add up the hidden rows too).
   - "Add up": pick numbers, or a whole column by its heading, and a bar at the bottom shows how many,
     their total and their average, like a spreadsheet. Ctrl+click (⌘+click on a Mac) on a number does
     the same at any time.
   - A reference code that is not a link copies itself with a click. "/" jumps to the find box; the
     keyboard shortcuts are listed under Ctrl+K and the account menu.
   Nothing here changes what is saved: it only reorders, hides or highlights what is already on screen.
   A table keeps its own order when the order means something (statement sections, category rows,
   rows across several columns) or when it has boxes to type in; a screen can also opt out with
   data-nosort on the table. */

const TT = { sorts: new Map(), finds: new Map(), picked: new Map(), adding: false, pill: null, mo: null };
const TT_EMPTY = /^(|—|-|–|·|n\/a)$/i;
const TT_MONTHS = [
  ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
  ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
];
const TT_STRUCT = ['sec', 'sub', 'cat'];
const ttCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ttText = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();

/** The number written in a cell, as { v, dec } — or null when the cell holds anything else.
    Reads 1,234.50 · -12 · (1,234.50) · 12% · SAR 40 · +3 · 7*  */
function ttNum(s) {
  let t = String(s).replace(/SAR|ر\.س|﷼/g, '').replace(/[\s ‎‏]/g, '').replace(/[−–]/g, '-');
  let neg = false;
  if (/^\(.+\)$/.test(t)) { neg = true; t = t.slice(1, -1); }
  t = t.replace(/^\+/, '').replace(/[%*×]+$/, '');
  if (!/^-?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(t)) return null;
  const v = Number(t.replace(/,/g, ''));
  if (!Number.isFinite(v)) return null;
  return { v: neg ? -v : v, dec: (t.split('.')[1] || '').length };
}
/** A date written in a cell as a number that sorts (yyyymmddhhmm), or null. */
function ttDate(s) {
  let m = /^(\d{2})\/(\d{2})\/(\d{4})(?:,?\s*(\d{2}):(\d{2}))?/.exec(s);
  if (m) return Number(m[3] + m[2] + m[1] + (m[4] || '00') + (m[5] || '00'));
  m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return Number(m[1] + m[2] + m[3] + '0000');
  m = /^(\S+) (\d{4})$/.exec(s); // a month: "November 2026" or "نوفمبر 2026"
  if (m) {
    const w = m[1].toLowerCase(), i = Math.max(TT_MONTHS[0].indexOf(w), TT_MONTHS[1].indexOf(w));
    if (i >= 0) return Number(m[2] + String(i + 1).padStart(2, '0') + '010000');
  }
  return null;
}
/** Words for searching: small letters, Arabic without vowel marks and with one form of alef, ta marbuta and ya. */
const ttFold = (s) => String(s).toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const ttCell = (td) => (td.dataset.sort != null ? td.dataset.sort : ttText(td));
const ttIsTotal = (tr) => tr.classList.contains('total');
/** The number in a cell that can be added up (codes are not amounts). */
const ttVal = (td) => (td.classList.contains('code') || td.querySelector('.code') ? null : ttNum(ttText(td)));
const ttTyping = (el) => el && (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.isContentEditable);

/** Can this table be sorted and searched row by row? */
function ttPlain(table) {
  if (table.hasAttribute('data-nosort') || !table.tHead || table.tHead.rows.length !== 1 || table.tBodies.length !== 1) return false;
  if ([...table.tHead.rows[0].cells].some((c) => c.colSpan > 1)) return false;
  const body = table.tBodies[0];
  if (body.querySelector('input:not([type=checkbox]), select, textarea')) return false;
  for (const r of body.rows) {
    if (TT_STRUCT.some((c) => r.classList.contains(c))) return false;
    for (const c of r.cells) if (c.colSpan > 1 || c.rowSpan > 1) return false;
  }
  return true;
}
const ttRows = (table) => [...table.tBodies[0].rows].filter((r) => !ttIsTotal(r));

/** Set a table up (again, after a screen redrew it). */
function ttEnhance(table) {
  if (!table.isConnected || table.closest('#main-old, .print-only, .quick-box') || !table.tBodies[0]) return;
  const st = table._tt || (table._tt = { col: -1, dir: 0, q: '' });
  const body = table.tBodies[0];
  // the first order of the rows, so a third click can bring it back
  const all = [...body.rows];
  if (all.some((r) => r._o == null)) { let n = Math.max(-1, ...all.map((r) => r._o ?? -1)); for (const r of all) if (r._o == null) r._o = ++n; }
  for (const td of body.querySelectorAll('td')) td.classList.toggle('tt-n', !!ttVal(td));
  st.plain = ttPlain(table);
  const rows = ttRows(table);
  st.sortable = st.plain && rows.length >= 3;
  if (st.sortable) {
    [...table.tHead.rows[0].cells].forEach((th, i) => {
      const ok = ttText(th) && !th.querySelector('input, button, select, a') && rows.some((r) => r.cells[i] && !TT_EMPTY.test(ttCell(r.cells[i])));
      th.classList.toggle('tt-s', !!ok);
      if (ok) {
        if (!th.hasAttribute('tabindex')) th.tabIndex = 0;
        th.setAttribute('aria-sort', st.col === i ? (st.dir > 0 ? 'ascending' : 'descending') : 'none');
        if (!th.title) th.title = tr('Sort');
      }
    });
    // the order chosen before the screen refreshed itself
    const key = ttKey(table), mem = key && TT.sorts.get(key);
    if (mem && st.col < 0) { st.col = mem.col; st.dir = mem.dir; }
    if (!st.q && key && TT.finds.get(key)) st.q = TT.finds.get(key); // and what was typed in the find box
    if (st.col >= 0) ttSort(table, st.col, st.dir, true);
  }
  ttBar(table);
  if (st.q) ttFilter(table);
}
function ttKey(table) {
  const all = [...document.querySelectorAll('#main table.t')];
  const i = all.indexOf(table);
  return i < 0 ? null : `${parseHash().path}#${i}#${table.tHead?.rows[0]?.cells.length || 0}`;
}

/** The kind of values in a column: 'num', 'date' or 'text'. */
function ttKind(rows, col) {
  const vals = rows.map((r) => (r.cells[col] ? ttCell(r.cells[col]) : '')).filter((s) => !TT_EMPTY.test(s));
  if (vals.length && vals.every((s) => ttNum(s))) return 'num';
  if (vals.length && vals.every((s) => ttDate(s) != null)) return 'date';
  return 'text';
}
/** Sort by column col: dir 1 = A–Z / smallest first, -1 = the other way, 0 = the first order. */
function ttSort(table, col, dir, quiet) {
  const st = table._tt, body = table.tBodies[0];
  const rows = ttRows(table), totals = [...body.rows].filter(ttIsTotal);
  let order;
  if (!dir) order = [...rows].sort((a, b) => a._o - b._o);
  else {
    const kind = ttKind(rows, col);
    const coll = new Intl.Collator(LANG === 'ar' ? 'ar' : 'en', { numeric: true, sensitivity: 'base' });
    const keyed = rows.map((r) => {
      const s = r.cells[col] ? ttCell(r.cells[col]) : '';
      const k = TT_EMPTY.test(s) ? null : kind === 'num' ? ttNum(s).v : kind === 'date' ? ttDate(s) : s;
      return { r, k };
    });
    keyed.sort((a, b) => {
      if (a.k == null || b.k == null) return (a.k == null) - (b.k == null) || a.r._o - b.r._o; // empty cells always last
      const c = kind === 'text' ? coll.compare(a.k, b.k) : a.k - b.k;
      return c * dir || a.r._o - b.r._o;
    });
    order = keyed.map((x) => x.r);
  }
  const changed = order.some((r, i) => body.rows[i] !== r);
  if (changed) {
    const flip = !quiet && !ttCalm() && rows.length <= 150 ? new Map(rows.map((r) => [r, r.getBoundingClientRect().top])) : null;
    body.append(...order, ...totals);
    TT.mo?.takeRecords(); // our own move: not a redraw by the screen
    if (flip) { // each row glides from where it was to where it is now
      for (const r of order) {
        const dy = flip.get(r) - r.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    }
  }
  st.col = dir ? col : -1; st.dir = dir;
  [...table.tHead.rows[0].cells].forEach((th, i) => { if (th.classList.contains('tt-s')) th.setAttribute('aria-sort', st.col === i ? (dir > 0 ? 'ascending' : 'descending') : 'none'); });
  const key = ttKey(table);
  if (key) { if (dir) TT.sorts.set(key, { col, dir }); else TT.sorts.delete(key); }
}
function ttHeadClick(th) {
  const table = th.closest('table.t'), st = table?._tt;
  if (!st?.sortable) return;
  const col = th.cellIndex;
  // amounts (right-aligned columns) and dates biggest / newest first; words and codes A–Z first
  const first = th.classList.contains('num') || ttKind(ttRows(table), col) === 'date' ? -1 : 1;
  const dir = st.col !== col ? first : st.dir === first ? -first : 0;
  ttSort(table, col, dir);
}

/** The bar over a table: the find box, how many rows show, and the Add up button. */
function ttBar(table) {
  const st = table._tt, wrap = table.parentElement?.classList.contains('tbl-wrap') ? table.parentElement : table;
  const rows = ttRows(table);
  // a screen that has its own search box over this table keeps it, and gets no second one
  const card = table.closest('.card');
  const own = card && [...card.querySelectorAll('input')].some((i) => ['text', 'search'].includes(i.type) && !i.closest('table, .tt'));
  const canFind = st.plain && rows.length >= 8 && !table.closest('.doc, .modal') && !own;
  const canAdd = rows.length >= 6 && table.querySelectorAll('tbody td.tt-n').length >= 3 && !table.closest('.modal');
  let bar = wrap.previousElementSibling?.classList.contains('tt') ? wrap.previousElementSibling : null;
  if (!canFind && !canAdd) { bar?.remove(); TT.mo?.takeRecords(); return; }
  if (bar && bar._table !== table && bar._table?.isConnected) bar = null;
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'tt no-print';
    bar.innerHTML = `<label class="tt-find"${canFind ? '' : ' hidden'}>${icon('search')}<input type="search" class="input" data-nodirty placeholder="Find in this table…" aria-label="Find in this table" autocomplete="off" spellcheck="false"></label>
      <span class="tt-count muted" data-noi18n aria-live="polite"></span><span class="grow"></span>
      <button type="button" class="btn sm tt-add" aria-pressed="false" title="Pick numbers to add them up"${canAdd ? '' : ' hidden'}>${icon('sigma')}<span>Add up</span></button>`;
    wrap.before(bar);
    TT.mo?.takeRecords();
    if (st.q) $('input', bar).value = st.q;
  }
  bar._table = table;
  $('.tt-find', bar).hidden = !canFind;
  $('.tt-add', bar).hidden = !canAdd;
  $('.tt-add', bar).setAttribute('aria-pressed', TT.adding);
  ttCount(table);
}
function ttCount(table) {
  const bar = table._tt && (table.parentElement?.classList.contains('tbl-wrap') ? table.parentElement : table).previousElementSibling;
  if (!bar?.classList.contains('tt')) return;
  const rows = ttRows(table), shown = rows.filter((r) => !r.hidden).length;
  const c = $('.tt-count', bar);
  if (!$('.tt-find', bar).hidden) {
    c.textContent = table._tt.q ? tr(`${shown} of ${rows.length}`) + (shown ? '' : ' · ' + tr('Nothing in this table matches.')) : tr(`${rows.length} rows`);
    c.title = table._tt.q && (table.tFoot || [...table.tBodies[0].rows].some(ttIsTotal)) ? tr('Totals are hidden while you search') : '';
  } else c.textContent = '';
}
function ttFilter(table) {
  const st = table._tt, words = ttFold(st.q).split(/\s+/).filter(Boolean);
  for (const r of ttRows(table)) {
    if (r._f == null || r._fs !== r.textContent.length) { r._f = ttFold(r.textContent.replace(/\s+/g, ' ')); r._fs = r.textContent.length; }
    r.hidden = !words.every((w) => r._f.includes(w));
  }
  table.classList.toggle('tt-finding', words.length > 0);
  ttCount(table);
}

// ───────────────────────── Add up ─────────────────────────
function ttPick(td, on) {
  const n = ttVal(td);
  if (!n) return;
  const has = TT.picked.has(td);
  if (on === undefined ? has : !on) { TT.picked.delete(td); td.classList.remove('tt-pk'); } else if (!has) { TT.picked.set(td, n); td.classList.add('tt-pk'); }
}
function ttPickColumn(th) {
  const table = th.closest('table.t'), col = th.cellIndex;
  const cells = [...table.tBodies[0].rows].filter((r) => !r.hidden && !ttIsTotal(r) && !TT_STRUCT.some((c) => r.classList.contains(c))).map((r) => r.cells[col]).filter((td) => td && td.colSpan === 1 && ttVal(td));
  const all = cells.length && cells.every((td) => TT.picked.has(td));
  cells.forEach((td) => ttPick(td, !all));
}
function ttAdding(on) {
  TT.adding = on;
  document.body.classList.toggle('tt-adding', on);
  $$('.tt-add').forEach((b) => b.setAttribute('aria-pressed', on));
  if (!on) ttClear(); else ttPill();
}
function ttClear() {
  for (const td of TT.picked.keys()) td.classList.remove('tt-pk');
  TT.picked.clear();
  ttPill();
}
const ttFmt = (v, dec) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
function ttPill() {
  for (const td of [...TT.picked.keys()]) if (!td.isConnected) TT.picked.delete(td);
  const n = TT.picked.size;
  if (!n && !TT.adding) {
    if (TT.pill) { const p = TT.pill; TT.pill = null; p.classList.add('out'); setTimeout(() => p.remove(), 200); }
    return;
  }
  if (!TT.pill) {
    TT.pill = document.createElement('div');
    TT.pill.className = 'tt-pill no-print';
    TT.pill.setAttribute('role', 'status');
    TT.pill.setAttribute('aria-live', 'polite');
    document.body.append(TT.pill);
  }
  const vals = [...TT.picked.values()], dec = Math.max(0, ...vals.map((x) => x.dec));
  const sum = vals.reduce((s, x) => s + x.v, 0);
  TT.pill.dataset.total = sum.toFixed(dec);
  TT.pill.innerHTML = n
    ? `<span class="tt-pill-n">${icon('sigma')}<span>${esc(tr(`${n} picked`))}</span></span>
       <span class="tt-pill-v"><small>${esc(tr('Total'))}</small><b data-noi18n>${ttFmt(sum, dec)}</b></span>
       ${n > 1 ? `<span class="tt-pill-v"><small>${esc(tr('Average'))}</small><b data-noi18n>${ttFmt(sum / n, Math.max(dec, 2))}</b></span>` : ''}
       <button type="button" class="btn sm" data-tt-copy>${esc(tr('Copy total'))}</button>
       <button type="button" class="tt-x" data-tt-clear aria-label="${esc(tr(TT.adding ? 'Stop adding up' : 'Clear'))}" title="${esc(tr(TT.adding ? 'Stop adding up' : 'Clear'))}">${icon('x')}</button>`
    : `<span class="tt-pill-n">${icon('sigma')}<span>${esc(tr('Click numbers to add them up, or a column heading for the whole column.'))}</span></span>
       <button type="button" class="tt-x" data-tt-clear aria-label="${esc(tr('Stop adding up'))}" title="${esc(tr('Stop adding up'))}">${icon('x')}</button>`;
  $$('svg', TT.pill).forEach((s) => s.setAttribute('aria-hidden', 'true'));
}
async function ttCopy(text, what) {
  try { await navigator.clipboard.writeText(text); } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); } catch { /* nothing more to try */ } ta.remove();
  }
  toast(`${tr('Copied')}: ${what || text}`);
}

// ───────────────────────── keyboard shortcuts ─────────────────────────
function ttShortcuts() {
  if ($('.modal-bg')) return;
  const rows = [['Ctrl K', 'Go to any screen, or do something'], ['/', 'Find in the table on this screen'], [tr('Click a column heading'), 'Sort by it — again for the other way, a third time for the first order'],
    ['Ctrl + click', 'Add up a number (or press Add up over the table)'], ['Esc', 'Close a window or the item beside a list, stop adding up, clear the search'], ['Ctrl Enter', 'Save the open window'], ['? · F1', 'Help for this screen']];
  dialog({ title: 'Keyboard shortcuts', ok: 'Close', cancel: '', body: `<table class="t compact kbd-list" data-nosort><tbody>${rows.map(([k, l]) => `<tr><td><kbd data-noi18n>${esc(k)}</kbd></td><td>${esc(l)}</td></tr>`).join('')}</tbody></table>` });
}

// ───────────────────────── wiring (once) ─────────────────────────
function ttScan(root) {
  if (root.matches?.('table.t')) ttEnhance(root);
  root.querySelectorAll?.('table.t').forEach(ttEnhance);
  root.querySelectorAll?.('.code').forEach((c) => {
    if (c.dataset.cp || c.closest('a, button, label, tr[data-href], .quick-box, .area-l, select')) return;
    c.dataset.cp = '1'; c.classList.add('tt-copy'); if (!c.title) c.title = tr('Click to copy');
  });
}
TT.mo = new MutationObserver((recs) => {
  const tables = new Set(), roots = new Set();
  for (const m of recs) {
    const t = m.target.nodeType === 1 ? m.target.closest('table.t') : null;
    if (t) tables.add(t);
    for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches('table.t, .code') || n.querySelector('table.t, .code'))) roots.add(n);
  }
  if (!tables.size && !roots.size) return;
  roots.forEach(ttScan);
  tables.forEach((t) => { if (![...roots].some((r) => r.contains(t))) ttEnhance(t); });
  if (TT.picked.size) ttPill();
  TT.mo.takeRecords();
});
TT.mo.observe(document.body, { childList: true, subtree: true });

addEventListener('hashchange', () => { TT.sorts.clear(); TT.finds.clear(); if (TT.adding) ttAdding(false); else ttClear(); });

// Add up: in Add up mode a click on a number picks it (and does not open the row); Ctrl/⌘+click does it any time
document.addEventListener('click', (e) => {
  if (e.target.closest('.tt-pill, .modal-bg')) return;
  const cell = e.target.closest('table.t td'), th = e.target.closest('table.t thead th');
  const ctrl = (e.ctrlKey || e.metaKey) && !e.target.closest('a');
  if (cell && (TT.adding || ctrl) && !e.target.closest('button, input, select, textarea, label')) {
    if (!ttVal(cell)) { if (TT.adding) { e.preventDefault(); e.stopPropagation(); } return; }
    e.preventDefault(); e.stopPropagation();
    ttPick(cell); ttPill();
    return;
  }
  if (th && TT.adding && !e.target.closest('input, button')) { e.preventDefault(); e.stopPropagation(); ttPickColumn(th); ttPill(); }
}, true);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-tt-clear]')) { if (TT.adding) ttAdding(false); else ttClear(); return; }
  if (e.target.closest('[data-tt-copy]')) { const v = TT.pill?.dataset.total; if (v) ttCopy(v); return; }
  const add = e.target.closest('.tt-add');
  if (add) { ttAdding(!TT.adding); return; }
  const th = e.target.closest('table.t thead th.tt-s');
  if (th && !e.target.closest('input, button, a, select, label')) { ttHeadClick(th); return; }
  const code = e.target.closest('.tt-copy');
  if (code && !TT.adding && getSelection().isCollapsed) { ttCopy(ttText(code)); code.classList.remove('flash'); void code.offsetWidth; code.classList.add('flash'); }
});
document.addEventListener('input', (e) => {
  const inp = e.target.closest('.tt-find input');
  const table = inp?.closest('.tt')?._table;
  if (!table?._tt) return;
  table._tt.q = inp.value.trim();
  const key = ttKey(table);
  if (key) { if (table._tt.q) TT.finds.set(key, table._tt.q); else TT.finds.delete(key); }
  ttFilter(table);
});
document.addEventListener('keydown', (e) => {
  const th = e.target.closest?.('table.t thead th.tt-s');
  if (th && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (TT.adding) { ttPickColumn(th); ttPill(); } else ttHeadClick(th); return; }
  const inFind = e.target.closest?.('.tt-find input');
  if (inFind && e.key === 'Escape' && inFind.value) { e.preventDefault(); e.stopPropagation(); inFind.value = ''; inFind.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (ttTyping(document.activeElement) || $('.modal-bg, .quick-bg') || !state.me || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && (TT.adding || TT.picked.size)) { e.preventDefault(); if (TT.adding) ttAdding(false); else ttClear(); return; }
  if (e.key === '/') {
    const box = [...document.querySelectorAll('#main .tt-find:not([hidden]) input, #main input[type=search], #main .card-h input.input')].find((i) => i.offsetParent !== null);
    if (box) { e.preventDefault(); box.focus(); box.select(); }
  }
});
