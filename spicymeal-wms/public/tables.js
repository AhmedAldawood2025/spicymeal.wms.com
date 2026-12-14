'use strict';
/* SpicyMeal ERP — tables that answer back, on every screen, without any work in the screens themselves.
   - Click a column heading to sort by it (again: the other way round; a third time: back to the first
     order). Shift+click another heading to sort by that one as well: a small number beside each arrow
     says which comes first. Words and codes sort A–Z first; amounts and dates biggest / newest first.
     The order stays when the screen refreshes itself, and is forgotten when you open another screen.
   - Long tables get a "Find in this table" box that hides the rows that do not match, and says how
     many rows are shown. Total rows are hidden while you search (they would add up the hidden rows too).
     When nothing matches, one row says so.
   - A table with more than 50 rows is shown a page at a time (25, 50, 100 or all of them). Find and
     sort look at every row, not only the page on show; printing prints every row.
   - "Columns" hides the columns you do not need. The choice is kept on this device, for each table of
     each screen. A hidden column is only out of sight: a box inside it is still sent with its form.
   - "Select" puts a tick box in front of every row; the ticked rows can be copied (to paste into Excel
     or a message) or exported. "Export" downloads the table as it stands — the columns on show, the rows
     that match Find, in the order shown, every page — as an Excel file (xlsx.js).
   - "Add up": pick numbers, or a whole column by its heading, and a bar at the bottom shows how many,
     their total and their average, like a spreadsheet. Ctrl+click (⌘+click on a Mac) on a number does
     the same at any time.
   - On a phone a wide table becomes a list of cards: every row is a block, every cell has its column
     heading in front of it (data-th), the first column is the title. The headings are not shown then,
     so the tool bar gets a "Sort by" list. A table with boxes to type in keeps its shape and scrolls
     sideways inside its own frame instead.
   - A reference code that is not a link copies itself with a click. "/" jumps to the find box; the
     keyboard shortcuts are listed under Ctrl+K and the account menu.
   Nothing here changes what is saved: it only reorders, hides or highlights what is already on screen.
   A table keeps its own order when the order means something (statement sections, category rows,
   rows across several columns) or when it has boxes to type in; a screen can also opt out with
   data-nosort on the table (and out of the phone cards with data-nocards). */

const TT = { sorts: new Map(), finds: new Map(), mem: new Map(), picked: new Map(), adding: false, pill: null, mo: null, menu: null, cols: null };
const TT_EMPTY = /^(|—|-|–|·|n\/a)$/i;
const TT_MONTHS = [
  ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
  ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
];
const TT_STRUCT = ['sec', 'sub', 'cat'];
const TT_PAGE = 50;                // a table with more rows than this is shown a page at a time, this many rows first
const TT_SIZES = [25, 50, 100, 0]; // the choices for the rows on a page (0 = all of them)
const TT_COLS = 'wms_tt_cols';     // where the hidden columns are kept on this device
const TT_PHONE = matchMedia('(max-width: 640px)');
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

// Select puts one cell of its own (.tt-selc) in front of every row. Columns are counted without it
// everywhere: column 0 is always the screen's own first column.
const ttOff = (row) => (row?.cells[0]?.classList.contains('tt-selc') ? 1 : 0);
const ttC = (row, col) => row.cells[col + ttOff(row)];
const ttCol = (cell) => cell.cellIndex - ttOff(cell.parentElement);
const ttHead = (table) => [...table.tHead.rows[0].cells].filter((c) => !c.classList.contains('tt-selc'));
const ttNCols = (table) => { const r = table.tHead?.rows[0]; return r ? r.cells.length - ttOff(r) : 0; };
const ttMine = (tr) => tr.classList.contains('tt-none'); // our own "Nothing matches" row
const ttWrap = (table) => (table.parentElement?.classList.contains('tbl-wrap') ? table.parentElement : table);
const ttBarOf = (table) => { const b = ttWrap(table).previousElementSibling; return b?.classList.contains('tt') ? b : null; };
/** One row of headings, one heading for each column: the columns can be told apart by their heading. */
const ttSimple = (table) => !!table.tHead && table.tHead.rows.length === 1 && ![...table.tHead.rows[0].cells].some((c) => c.colSpan > 1);
/** Does the screen have boxes to type in or tick in the rows? (Ours do not count.) */
const ttInputs = (table) => [...table.querySelectorAll('tbody input, tbody select, tbody textarea')].some((el) => !el.closest('.tt-selc'));
const ttSig = (tr) => tr.dataset.href || ttText(tr); // what a row is known by after the screen drew it again

/** Can this table be sorted and searched row by row? */
function ttPlain(table) {
  if (table.hasAttribute('data-nosort') || !ttSimple(table) || table.tBodies.length !== 1) return false;
  const body = table.tBodies[0];
  if (body.querySelector('input:not([type=checkbox]), select, textarea')) return false;
  for (const r of body.rows) {
    if (ttMine(r)) continue;
    if (TT_STRUCT.some((c) => r.classList.contains(c))) return false;
    for (const c of r.cells) if (c.colSpan > 1 || c.rowSpan > 1) return false;
  }
  return true;
}
const ttRows = (table) => [...table.tBodies[0].rows].filter((r) => !ttIsTotal(r) && !ttMine(r));

/** Set a table up (again, after a screen redrew it). */
function ttEnhance(table) {
  if (!table.isConnected || table.closest('#main-old, .print-only, .quick-box') || !table.tBodies[0]) return;
  const st = table._tt || (table._tt = { col: -1, dir: 0, sort: [], q: '', page: 0, size: TT_PAGE, sel: false, picked: new Set(), sigs: new Set(), hide: new Set(), hash: location.hash, fresh: true });
  const body = table.tBodies[0];
  // the first order of the rows, so a third click can bring it back
  const all = [...body.rows].filter((r) => !ttMine(r));
  if (all.some((r) => r._o == null)) { let n = Math.max(-1, ...all.map((r) => r._o ?? -1)); for (const r of all) if (r._o == null) r._o = ++n; }
  for (const td of body.querySelectorAll('td')) td.classList.toggle('tt-n', !!ttVal(td));
  st.plain = ttPlain(table);
  st.head = ttSimple(table);
  st.inputs = ttInputs(table);
  const rows = ttRows(table);
  st.sortable = st.plain && rows.length >= 3;
  const key = ttKey(table);
  if (st.fresh) { // what was chosen before the screen drew this table again: the page, the rows on a page, Select and its ticks
    const mem = key && TT.mem.get(key);
    if (mem) { st.page = mem.page; st.size = mem.size; st.sel = mem.sel; st.sigs = new Set(mem.sigs); st.more = mem.sort; }
    st.fresh = false;
  }
  if (st.sortable) {
    const heads = ttHead(table);
    heads.forEach((th, i) => {
      const ok = ttText(th) && !th.querySelector('input, button, select, a') && rows.some((r) => ttC(r, i) && !TT_EMPTY.test(ttCell(ttC(r, i))));
      th.classList.toggle('tt-s', !!ok);
      if (ok) {
        if (!th.hasAttribute('tabindex')) th.tabIndex = 0;
        if (!th.title) th.title = tr('Sort (Shift+click: sort by this column as well)');
      }
    });
    // the order chosen before the screen refreshed itself (with the further columns, when they were kept)
    const mem = key && TT.sorts.get(key);
    if (mem && st.col < 0) st.sort = st.more?.[0]?.col === mem.col && st.more[0].dir === mem.dir ? st.more.map((s) => ({ ...s })) : [{ col: mem.col, dir: mem.dir }];
    if (!st.q && key && TT.finds.get(key)) st.q = TT.finds.get(key); // and what was typed in the find box
    st.sort = st.sort.filter((s) => heads[s.col]?.classList.contains('tt-s'));
    if (st.sort.length) ttOrder(table, true); else { st.col = -1; st.dir = 0; ttMarks(table); } // with no order chosen the rows stay where the screen put them
  }
  st.more = null;
  ttCan(table, rows);
  ttSelSync(table);
  ttCols(table);
  ttLabel(table);
  ttBar(table);
  if (st.q) ttFilter(table); else ttPage(table);
  TT.mo?.takeRecords(); // all of this was our own doing, not a redraw by the screen
}
function ttKey(table) {
  const all = [...document.querySelectorAll('#main table.t')];
  const i = all.indexOf(table);
  return i < 0 ? null : `${parseHash().path}#${i}#${ttNCols(table)}`;
}
/** Where a table lives: its screen (a number in the address counts as "any"), which table on it, how many columns. */
function ttPlace(table) {
  const box = table.closest('.main'), st = table._tt;
  if (!box || !st) return null;
  const route = (st.hash.slice(2) || 'panel').split('?')[0].replace(/\/\d+(?=\/|$)/g, '/*');
  return `${route}#${[...box.querySelectorAll('table.t')].indexOf(table)}#${ttNCols(table)}`;
}
/** What is kept of a table while its screen is drawn again. */
const ttMemo = (st) => ({ sort: st.sort.map((s) => ({ ...s })), page: st.page, size: st.size, sel: st.sel, sigs: [...st.sigs] });
function ttRemember(table) {
  const key = ttKey(table);
  if (key) TT.mem.set(key, ttMemo(table._tt));
}

/** What this table can offer. The tool bar keeps its old rule: it is there for a find box or for Add up. */
function ttCan(table, rows) {
  const st = table._tt, card = table.closest('.card');
  // a screen that has its own search box over this table keeps it, and gets no second one
  const own = card && [...card.querySelectorAll('input')].some((i) => ['text', 'search'].includes(i.type) && !i.closest('table, .tt'));
  const pop = !!table.closest('.modal'), doc = !!table.closest('.doc');
  const spans = [...table.querySelectorAll('[rowspan]')].some((c) => c.rowSpan > 1);
  const find = st.plain && rows.length >= 8 && !doc && !pop && !own;
  const add = rows.length >= 6 && table.querySelectorAll('tbody td.tt-n').length >= 3 && !pop;
  const bar = find || add;
  const named = st.head ? ttHead(table).filter((th) => ttText(th)).length : 0;
  // on a phone: cards for a wide table without boxes to type in (statements and documents too)
  const cards = st.head && !st.inputs && !spans && ttNCols(table) > 4 && !table.hasAttribute('data-nocards');
  st.can = { find, add, bar, cards,
    sortBy: st.sortable && cards && TT_PHONE.matches, // the headings are hidden on the cards of a phone
    cols: bar && st.head && !spans && named >= 2 && !doc,
    sel: bar && st.plain && !st.inputs && !doc && rows.length >= 2,
    xls: bar && st.head && !st.inputs && rows.length >= 1 && typeof XLSX !== 'undefined' && !ttOwnExport(table),
    page: st.plain && !st.inputs && rows.length > TT_PAGE && !doc && !pop };
}
/** A screen whose page head already has an Excel or Export button gets no second one over the table. */
function ttOwnExport(table) {
  const head = table.closest('.main')?.querySelector('.page-head');
  return !!head && [...head.querySelectorAll('button, a')].some((b) => b.matches('[data-xlsx]') || /excel|export/i.test(b.textContent) || [tr('Excel'), tr('Export')].some((w) => b.textContent.includes(w)));
}

/** The kind of values in a column: 'num', 'date' or 'text'. */
function ttKind(rows, col) {
  const vals = rows.map((r) => (ttC(r, col) ? ttCell(ttC(r, col)) : '')).filter((s) => !TT_EMPTY.test(s));
  if (vals.length && vals.every((s) => ttNum(s))) return 'num';
  if (vals.length && vals.every((s) => ttDate(s) != null)) return 'date';
  return 'text';
}
/** Put the rows in the order of st.sort: a list of { col, dir }, the first one counts most
    (dir 1 = A–Z / smallest first, -1 = the other way); an empty list is the first order. */
function ttOrder(table, quiet) {
  const st = table._tt, body = table.tBodies[0];
  const rows = ttRows(table), rest = [...body.rows].filter((r) => ttIsTotal(r) || ttMine(r));
  let order;
  if (!st.sort.length) order = [...rows].sort((a, b) => a._o - b._o);
  else {
    const coll = new Intl.Collator(LANG === 'ar' ? 'ar' : 'en', { numeric: true, sensitivity: 'base' });
    const by = st.sort.map(({ col, dir }) => {
      const kind = ttKind(rows, col);
      const keys = new Map(rows.map((r) => {
        const s = ttC(r, col) ? ttCell(ttC(r, col)) : '';
        return [r, TT_EMPTY.test(s) ? null : kind === 'num' ? ttNum(s).v : kind === 'date' ? ttDate(s) : s];
      }));
      return { dir, kind, keys };
    });
    order = [...rows].sort((a, b) => {
      for (const { dir, kind, keys } of by) {
        const x = keys.get(a), y = keys.get(b);
        if (x == null || y == null) { if ((x == null) !== (y == null)) return (x == null) - (y == null); continue; } // empty cells always last
        const c = kind === 'text' ? coll.compare(x, y) : x - y;
        if (c) return c * dir;
      }
      return a._o - b._o;
    });
  }
  const changed = order.some((r, i) => body.rows[i] !== r);
  let flip = null; // where each row on show was, so it can glide to where it is now
  if (changed && !quiet && !ttCalm()) { const seen = rows.filter((r) => r.getClientRects().length); if (seen.length <= 150) flip = new Map(seen.map((r) => [r, r.getBoundingClientRect().top])); }
  if (changed) { body.append(...order, ...rest); TT.mo?.takeRecords(); } // our own move: not a redraw by the screen
  st.col = st.sort[0]?.col ?? -1; st.dir = st.sort[0]?.dir ?? 0; // the first column of the order, where app.js looks for it (ttKeep)
  ttMarks(table);
  const key = ttKey(table);
  if (key) { if (st.sort.length) TT.sorts.set(key, { col: st.col, dir: st.dir }); else TT.sorts.delete(key); }
  if (quiet) return;
  st.page = 0; // a new order starts on its first page
  ttPage(table);
  ttRemember(table);
  ttSortBy(table);
  if (flip) {
    for (const r of order) {
      if (!flip.has(r) || !r.getClientRects().length) continue;
      const dy = flip.get(r) - r.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.25,.1,.25,1)' });
    }
  }
}
/** Sort by one column: dir 1 = A–Z / smallest first, -1 = the other way, 0 = the first order. */
function ttSort(table, col, dir, quiet) {
  table._tt.sort = dir ? [{ col, dir }] : [];
  ttOrder(table, quiet);
}
/** The arrows in the headings, and the number beside each one when the rows are sorted by several columns. */
function ttMarks(table) {
  const st = table._tt;
  ttHead(table).forEach((th, i) => {
    if (!th.classList.contains('tt-s')) return;
    const n = st.sort.findIndex((s) => s.col === i);
    th.setAttribute('aria-sort', n < 0 ? 'none' : st.sort[n].dir > 0 ? 'ascending' : 'descending');
    if (n >= 0 && st.sort.length > 1) th.dataset.ord = n + 1; else delete th.dataset.ord;
  });
}
function ttHeadClick(th, more) {
  const table = th.closest('table.t'), st = table?._tt;
  if (!st?.sortable) return;
  const col = ttCol(th);
  // amounts (right-aligned columns) and dates biggest / newest first; words and codes A–Z first
  const first = th.classList.contains('num') || ttKind(ttRows(table), col) === 'date' ? -1 : 1;
  const at = st.sort.findIndex((s) => s.col === col), was = at < 0 ? 0 : st.sort[at].dir;
  const dir = !was ? first : was === first ? -first : 0;
  if (more) { // Shift: this column joins the ones already chosen (again: the other way; a third time: it leaves)
    if (at < 0) st.sort.push({ col, dir }); else if (dir) st.sort[at].dir = dir; else st.sort.splice(at, 1);
  } else st.sort = st.sort.length === 1 && at === 0 ? (dir ? [{ col, dir }] : []) : [{ col, dir: first }];
  ttOrder(table);
}
/** The "Sort by" list of the tool bar (phones, where the headings of a card table are not shown). */
function ttSortBy(table) {
  const st = table._tt, sel = ttBarOf(table)?.querySelector('.tt-sort select');
  if (!sel) return;
  const opts = [['', tr('Sort by')]];
  if (st.head) ttHead(table).forEach((th, i) => { if (th.classList.contains('tt-s')) opts.push([`${i}:1`, `${ttText(th)} ↑`], [`${i}:-1`, `${ttText(th)} ↓`]); });
  const sig = opts.map((o) => o.join('=')).join('|');
  if (sel._sig !== sig) { sel._sig = sig; sel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join(''); }
  const now = st.sort.length ? `${st.sort[0].col}:${st.sort[0].dir}` : '';
  for (const o of sel.options) o.selected = o.defaultSelected = o.value === now; // "as first shown", so the screen does not take it for something typed
}

/** The bar over a table: the find box, how many rows show, then Sort by (phones), Columns, Select, Add up and Export. */
function ttBar(table) {
  const st = table._tt, can = st.can, wrap = ttWrap(table);
  let bar = wrap.previousElementSibling?.classList.contains('tt') ? wrap.previousElementSibling : null;
  // no find box and nothing to add up: no bar — except on a phone, where the cards need a place to sort from
  if (!can.bar && !can.sortBy) { if (bar) { if (TT.menu?.bar === bar) ttMenu(null); bar.remove(); } TT.mo?.takeRecords(); return; }
  if (bar && bar._table !== table && bar._table?.isConnected) bar = null;
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'tt no-print';
    bar.innerHTML = `<label class="tt-find">${icon('search')}<input type="search" class="input" data-nodirty placeholder="Find in this table…" aria-label="Find in this table" autocomplete="off" spellcheck="false"></label>
      <span class="tt-count muted" data-noi18n aria-live="polite"></span><span class="grow"></span>
      <label class="tt-sort" title="Sort by">${icon('list')}<select class="input" data-noi18n aria-label="Sort by"></select></label>
      <span class="tt-pop"><button type="button" class="btn sm tt-b tt-colbtn" aria-haspopup="true" aria-expanded="false" aria-label="Columns" title="Show or hide columns">${icon('grid')}<span>Columns</span><b class="tt-badge" data-noi18n hidden></b></button></span>
      <button type="button" class="btn sm tt-b tt-selbtn" aria-pressed="false" aria-label="Select" title="Select rows to copy or export them">${icon('check')}<span>Select</span></button>
      <button type="button" class="btn sm tt-b tt-add" aria-pressed="false" aria-label="Add up" title="Pick numbers to add them up">${icon('sigma')}<span>Add up</span></button>
      <button type="button" class="btn sm tt-b tt-xls" aria-label="Export" title="Download this table as an Excel file">${icon('file')}<span>Export</span></button>
      <div class="tt-bulk" hidden><b class="tt-bulk-n" data-noi18n aria-live="polite"></b><button type="button" class="btn sm" data-tt-bulk="all">Select all</button><span class="grow"></span>
        <button type="button" class="btn sm" data-tt-bulk="copy">Copy</button><button type="button" class="btn sm" data-tt-bulk="xls">Export selected</button><button type="button" class="btn sm ghost" data-tt-bulk="clear">Clear</button></div>`;
    $$('svg', bar).forEach((s) => s.setAttribute('aria-hidden', 'true'));
    wrap.before(bar);
    if (st.q) $('input', bar).value = st.q;
  }
  if (TT.menu?.bar === bar && (TT.menu.table !== table || !can.cols)) ttMenu(null);
  bar._table = table;
  bar.classList.toggle('tt-phone', !can.bar);
  $('.tt-find', bar).hidden = !can.find;
  $('.tt-sort', bar).hidden = !can.sortBy;
  $('.tt-pop', bar).hidden = !can.cols;
  $('.tt-selbtn', bar).hidden = !can.sel;
  $('.tt-add', bar).hidden = !can.add;
  $('.tt-xls', bar).hidden = !can.xls;
  $('.tt-add', bar).setAttribute('aria-pressed', TT.adding);
  $('.tt-selbtn', bar).setAttribute('aria-pressed', st.sel);
  // how many columns are hidden, on the Columns button
  const n = st.hid ? st.hide.size : 0, badge = $('.tt-badge', bar);
  badge.hidden = !n;
  if (badge.textContent !== String(n)) badge.textContent = n;
  if (TT.menu?.table === table) ttMenuFill();
  ttSortBy(table);
  ttBulk(table);
  ttCount(table);
}
function ttCount(table) {
  const bar = table._tt && ttBarOf(table);
  if (!bar) return;
  const rows = ttRows(table), shown = rows.filter((r) => !r.hidden).length;
  const c = $('.tt-count', bar);
  if (!$('.tt-find', bar).hidden) {
    c.textContent = table._tt.q ? tr(`${shown} of ${rows.length}`) : tr(`${rows.length} rows`);
    c.title = table._tt.q && (table.tFoot || [...table.tBodies[0].rows].some(ttIsTotal)) ? tr('Totals are hidden while you search') : '';
  } else c.textContent = '';
}
function ttFilter(table) {
  const st = table._tt, words = ttFold(st.q).split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const r of ttRows(table)) {
    if (r._f == null || r._fs !== r.textContent.length) { r._f = ttFold(r.textContent.replace(/\s+/g, ' ')); r._fs = r.textContent.length; }
    r.hidden = !words.every((w) => r._f.includes(w));
    if (!r.hidden) shown++;
  }
  table.classList.toggle('tt-finding', words.length > 0);
  ttNone(table, words.length > 0 && !shown);
  ttPage(table);
  ttCount(table);
}
/** One row across the table that says nothing matches (data-s: a screen that searches its own rows by it finds it empty). */
function ttNone(table, on) {
  const body = table.tBodies[0], wide = table.tHead ? table.tHead.rows[0].cells.length : 1;
  let row = [...body.rows].find(ttMine);
  if (on && !row) {
    row = document.createElement('tr');
    row.className = 'tt-none'; row.dataset.s = '';
    row.innerHTML = `<td colspan="${wide}"><span class="tt-none-in">${icon('search')}<span>${esc(tr('Nothing matches — try another word.'))}</span></span></td>`;
    $('svg', row).setAttribute('aria-hidden', 'true');
    body.append(row);
  } else if (!on && row) row.remove();
  else if (row && row.cells[0].colSpan !== wide) row.cells[0].colSpan = wide;
  TT.mo?.takeRecords();
}

// ───────────────────────── pages ─────────────────────────
/** Show the page the table is on (of the rows that Find, or the screen's own search box, left in), and the pager under it. */
function ttPage(table) {
  const st = table._tt, wrap = ttWrap(table), rows = ttRows(table);
  let pg = wrap.nextElementSibling?.classList.contains('tt-pager') ? wrap.nextElementSibling : null;
  if (!st.can?.page) {
    if (st.paged) { for (const r of rows) r.classList.remove('tt-off'); st.paged = false; }
    pg?.remove(); TT.mo?.takeRecords();
    return;
  }
  st.paged = true;
  const live = rows.filter((r) => !r.hidden), n = live.length, size = st.size || n || 1, pages = Math.max(1, Math.ceil(n / size));
  st.page = Math.min(Math.max(0, st.page), pages - 1);
  const a = st.page * size, b = Math.min(a + size, n);
  live.forEach((r, i) => r.classList.toggle('tt-off', i < a || i >= b));
  for (const r of rows) if (r.hidden) r.classList.remove('tt-off');
  if (!pg) {
    pg = document.createElement('div');
    pg.className = 'tt-pager no-print';
    pg.innerHTML = `<label class="tt-size"><span>Rows per page</span><select class="input" data-noi18n aria-label="Rows per page">${TT_SIZES.map((s) => `<option value="${s}">${s || esc(tr('All'))}</option>`).join('')}</select></label>
      <span class="grow"></span><span class="tt-range" data-noi18n aria-live="polite"></span>
      <button type="button" class="btn sm tt-pg" data-tt-page="-1" aria-label="Previous page" title="Previous page">${icon('chevL')}</button>
      <button type="button" class="btn sm tt-pg" data-tt-page="1" aria-label="Next page" title="Next page">${icon('chevR')}</button>`;
    $$('svg', pg).forEach((s) => s.setAttribute('aria-hidden', 'true'));
    wrap.after(pg);
  }
  pg._table = table;
  for (const o of $('select', pg).options) o.selected = o.defaultSelected = Number(o.value) === st.size;
  const range = n ? tr(`${a + 1}–${b} of ${n}`) : tr(`0 of ${rows.length}`);
  if ($('.tt-range', pg).textContent !== range) $('.tt-range', pg).textContent = range;
  $('[data-tt-page="-1"]', pg).disabled = st.page <= 0;
  $('[data-tt-page="1"]', pg).disabled = st.page >= pages - 1;
  TT.mo?.takeRecords();
}

// ───────────────────────── columns ─────────────────────────
/** The hidden columns of every table, as kept on this device: { place: [column, …] }. */
function ttColsRead() {
  if (TT.cols) return TT.cols;
  try { TT.cols = JSON.parse(localStorage.getItem(TT_COLS) || '{}'); } catch { TT.cols = null; } // storage blocked: kept until the page is closed
  if (!TT.cols || typeof TT.cols !== 'object' || Array.isArray(TT.cols)) TT.cols = {};
  return TT.cols;
}
function ttColsSave(table) {
  const all = ttColsRead(), at = ttPlace(table), hide = [...table._tt.hide].sort((a, b) => a - b);
  if (!at) return;
  if (hide.length) all[at] = hide; else delete all[at];
  try { localStorage.setItem(TT_COLS, JSON.stringify(all)); } catch { /* storage blocked */ }
}
/** Put the hidden columns out of sight (display only: a box inside a hidden cell is still sent with its form). */
function ttCols(table) {
  const st = table._tt, at = ttPlace(table);
  if (st.at !== at) { // first time here, or the table moved on its screen: what was chosen for this place before
    st.at = at;
    const saved = at && ttColsRead()[at], n = ttNCols(table);
    st.hide = new Set(Array.isArray(saved) ? saved.filter((i) => Number.isInteger(i) && i >= 0 && i < n) : []);
  }
  // only where the Columns button is there to bring them back, and never every column
  const on = st.can.cols && st.hide.size > 0 && ttHead(table).some((th, i) => ttText(th) && !st.hide.has(i));
  if (!on && !st.hid) return;
  st.hid = on;
  for (const row of table.rows) {
    if (ttMine(row)) continue;
    let c = 0; // the column a cell starts in: a cell across several columns hides only when all of them do
    for (const cell of row.cells) {
      if (cell.classList.contains('tt-selc')) continue;
      let gone = on;
      for (let k = c; gone && k < c + cell.colSpan; k++) if (!st.hide.has(k)) gone = false;
      cell.classList.toggle('tt-hid', gone);
      c += cell.colSpan;
    }
  }
}
/** Open the Columns menu under its button (no button: close the one that is open). */
function ttMenu(btn) {
  if (TT.menu) { TT.menu.btn.setAttribute('aria-expanded', 'false'); TT.menu.el.remove(); TT.menu = null; }
  if (!btn) return;
  const bar = btn.closest('.tt'), table = bar?._table;
  if (!table?._tt) return;
  const el = document.createElement('div');
  el.className = 'tt-menu';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', tr('Columns'));
  btn.parentElement.append(el);
  btn.setAttribute('aria-expanded', 'true');
  TT.menu = { el, btn, bar, table };
  ttMenuFill();
}
function ttMenuFill() {
  const { el, table } = TT.menu, st = table._tt, heads = ttHead(table).map(ttText);
  const left = heads.filter((h, i) => h && !st.hide.has(i)).length; // the last column on show cannot be hidden
  const sig = heads.join('|');
  if (el._sig !== sig) {
    el._sig = sig;
    el.innerHTML = `<b class="tt-menu-h">${esc(tr('Columns'))}</b>${heads.map((h, i) => (h ? `<label class="tt-opt"><input type="checkbox" data-nodirty data-tt-col="${i}"><span data-noi18n>${esc(h)}</span></label>` : '')).join('')}
      <button type="button" class="tt-menu-all" data-tt-showall>${esc(tr('Show all'))}</button>`;
  }
  for (const box of $$('input', el)) { const on = !st.hide.has(Number(box.dataset.ttCol)); box.checked = box.defaultChecked = on; box.disabled = on && left <= 1; }
  $('[data-tt-showall]', el).hidden = !st.hide.size;
}

// ───────────────────────── phones: cards ─────────────────────────
/** Give every cell the heading of its column (data-th), so a phone can show each row as a card. */
function ttLabel(table) {
  const st = table._tt;
  table.classList.toggle('tt-cards', st.can.cards);
  if (!st.can.cards) return;
  const heads = ttHead(table).map(ttText), lead = heads.findIndex((h, i) => !(st.hid && st.hide.has(i))); // the first column on show is the title
  for (const row of table.rows) {
    if (row.parentElement.tagName === 'THEAD' || ttMine(row)) continue;
    let c = 0, first = null, last = null;
    for (const cell of row.cells) {
      if (cell.classList.contains('tt-selc')) continue;
      const one = cell.colSpan === 1, th = one ? heads[c] || '' : '', empty = !cell.firstElementChild && !ttText(cell);
      if (cell.dataset.th !== th) cell.dataset.th = th;
      cell.classList.toggle('tt-t', one && c === lead);
      cell.classList.toggle('tt-e', empty); // nothing in it: left off the card
      if (!empty && !cell.classList.contains('tt-hid')) { first = first || cell; last = cell; }
      c += cell.colSpan;
    }
    // a total row often has nothing in its first column: its own word ("Total") is its title then
    const sum = row.classList.contains('total') || row.parentElement.tagName === 'TFOOT';
    if (sum && first && first.colSpan === 1 && !first.matches('.tt-n, .num') && !row.querySelector('td.tt-t:not(.tt-e):not(.tt-hid)')) first.classList.add('tt-t');
    for (const cell of row.cells) { cell.classList.toggle('tt-f', cell === first); cell.classList.toggle('tt-l', cell === last); } // the top and the bottom of the card
  }
}

// ───────────────────────── Select ─────────────────────────
/** Add the tick box column (Select is on) or take it away again, and tick what was ticked before. */
function ttSelSync(table) {
  const st = table._tt;
  if (st.sel && !st.can.sel) st.sel = false; // the screen turned it into a table that cannot be selected from
  for (const r of [...st.picked]) if (!r.isConnected) st.picked.delete(r);
  for (const row of table.rows) {
    if (ttMine(row)) continue;
    const has = !!ttOff(row);
    if (st.sel && !has) {
      const head = row.parentElement.tagName === 'THEAD', data = row.parentElement === table.tBodies[0] && !ttIsTotal(row);
      const cell = document.createElement(head ? 'th' : 'td');
      cell.className = 'tt-selc';
      if (head) cell.innerHTML = `<input type="checkbox" class="tt-all" data-nodirty aria-label="${esc(tr('Select all'))}" title="${esc(tr('Select all'))}">`;
      else if (data) cell.innerHTML = `<input type="checkbox" data-nodirty aria-label="${esc(tr('Select this row'))}">`;
      row.prepend(cell);
    } else if (!st.sel && has) row.cells[0].remove();
  }
  table.classList.toggle('tt-sel', st.sel);
  if (!st.sel) { for (const r of st.picked) r.classList.remove('tt-on'); st.picked.clear(); st.sigs.clear(); return; }
  const rows = ttRows(table);
  if (st.sigs.size) for (const r of rows) if (!st.picked.has(r) && st.sigs.has(ttSig(r))) st.picked.add(r); // the screen drew its rows again
  for (const r of rows) {
    const on = st.picked.has(r), box = $('input', r.cells[0]);
    r.classList.toggle('tt-on', on);
    if (box && box.checked !== on) box.checked = on;
  }
}
function ttMark(table, row, on) {
  const st = table._tt, box = ttOff(row) ? $('input', row.cells[0]) : null;
  if (on) st.picked.add(row); else st.picked.delete(row);
  row.classList.toggle('tt-on', on);
  if (box) box.checked = on;
}
/** A tick box was clicked: one row, a run of rows (Shift), or all the rows that Find left in (the box in the heading). */
function ttTick(box, run) {
  const table = box.closest('table.t'), st = table?._tt, row = box.closest('tr');
  if (!st) return;
  const rows = ttRows(table).filter((r) => !r.hidden);
  if (box.classList.contains('tt-all')) rows.forEach((r) => ttMark(table, r, box.checked));
  else {
    const a = run && st.last?.isConnected ? rows.indexOf(st.last) : -1, b = rows.indexOf(row);
    if (a >= 0 && b >= 0 && a !== b) rows.slice(Math.min(a, b), Math.max(a, b) + 1).forEach((r) => ttMark(table, r, box.checked));
    else ttMark(table, row, box.checked);
    st.last = row;
  }
  ttBulk(table);
}
/** The bar of Select: how many rows are ticked, and what can be done with them. */
function ttBulk(table) {
  const st = table._tt, n = st.picked.size, all = table.tHead?.querySelector('.tt-all');
  if (all) {
    const live = ttRows(table).filter((r) => !r.hidden), on = live.filter((r) => st.picked.has(r)).length;
    all.checked = live.length > 0 && on === live.length;
    all.indeterminate = on > 0 && on < live.length;
  }
  st.sigs = new Set([...st.picked].map(ttSig));
  ttRemember(table);
  const box = ttBarOf(table)?.querySelector('.tt-bulk');
  if (!box) return;
  box.hidden = !st.sel;
  const says = tr(`${n} selected`);
  if ($('.tt-bulk-n', box).textContent !== says) $('.tt-bulk-n', box).textContent = says;
  for (const b of $$('[data-tt-bulk]', box)) if (b.dataset.ttBulk !== 'all') b.disabled = !n;
}

// ───────────────────────── Export and Copy ─────────────────────────
/** What a cell says, without its buttons — as a real number when it is one (codes, phone numbers and very long numbers stay words). */
function ttSay(td, words) {
  let el = td;
  if (td.querySelector('button, .btn, input, select, textarea, svg, .sr-only, .no-print')) { el = td.cloneNode(true); el.querySelectorAll('button, .btn, input, select, textarea, svg, .sr-only, .no-print').forEach((x) => x.remove()); }
  const s = ttText(el);
  if (words || td.classList.contains('code') || td.querySelector('.code') || /^[-(]?0\d|^\+\d{7}|\d{12}|[%*×]$/.test(s)) return s;
  const n = ttNum(s);
  return n ? n.v : s;
}
/** The table as it stands: the columns on show, the rows that match (every page, not only the one on show), in the order shown.
    picked: only the ticked rows. words: everything as text (for the clipboard). */
function ttGrid(table, picked, words) {
  const st = table._tt, heads = ttHead(table).map(ttText);
  const line = (row) => {
    const out = [];
    let c = 0;
    for (const cell of row.cells) { if (cell.classList.contains('tt-selc')) continue; out[c] = ttSay(cell, words); for (let k = 1; k < cell.colSpan; k++) out[c + k] = ''; c += cell.colSpan; }
    while (out.length < heads.length) out.push('');
    return out;
  };
  const body = [...table.tBodies].flatMap((b) => [...b.rows]).filter((r) => !ttMine(r) && !r.hidden);
  const rows = body.filter((r) => (picked ? st.picked.has(r) : !ttIsTotal(r))).map(line);
  const foot = picked || st.q ? [] : [...body.filter(ttIsTotal), ...(table.tFoot ? table.tFoot.rows : [])].map(line); // totals count every row: not with Find or a few ticked rows
  // a column is left out when it is hidden, or when it has no heading and nothing to say (a column of buttons)
  const keep = heads.map((h, i) => !(st.hid && st.hide.has(i)) && (!!h || rows.some((r) => r[i] !== '')));
  const cut = (r) => r.filter((_, i) => keep[i]);
  return { header: cut(heads), rows: rows.map(cut), footer: foot.map(cut) };
}
function ttExport(table, picked) {
  const st = table._tt, g = ttGrid(table, picked);
  const h1 = ttText(table.closest('.main')?.querySelector('.page-head h1')), h2 = ttText(table.closest('.card')?.querySelector('.card-h h2, .card-h h3'));
  const name = (st.hash.slice(2) || 'panel').split('?')[0].replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'table';
  const day = state.me?.today || new Date().toISOString().slice(0, 10);
  try { XLSX.download(`${name}-${day}`, [{ name: h1 || tr('Table'), title: [h1, h2].filter(Boolean).join(' — '), header: g.header, rows: g.rows, footer: g.footer }]); } catch (e) { toast(e.message, true); }
}
/** The ticked rows to the clipboard, a tab between the cells: pastes straight into Excel. */
function ttCopyRows(table) {
  const g = ttGrid(table, true, true), flat = (r) => r.map((v) => String(v).replace(/[\t\r\n]+/g, ' ')).join('\t');
  ttCopy([g.header, ...g.rows].map(flat).join('\n'), tr(`${g.rows.length} rows`));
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
    ['Shift + click', 'Sort by one more column as well'],
    ['Ctrl + click', 'Add up a number (or press Add up over the table)'], ['Esc', 'Close a window or the item beside a list, stop adding up, clear the search'], ['Ctrl Enter', 'Save the open window'], ['? · F1', 'Help for this screen']];
  dialog({ title: 'Keyboard shortcuts', ok: 'Close', cancel: '', body: `<table class="t compact kbd-list" data-nosort><tbody>${rows.map(([k, l]) => `<tr><td><kbd data-noi18n>${esc(k)}</kbd></td><td>${esc(l)}</td></tr>`).join('')}</tbody></table>` });
}

// ───────────────────────── wiring (once) ─────────────────────────
function ttScan(root) {
  if (root.matches?.('table.t')) ttEnhance(root);
  root.querySelectorAll?.('table.t').forEach(ttEnhance);
  root.querySelectorAll?.('.code').forEach((c) => {
    if (c.dataset.cp || c.closest('a, button, label, tr[data-href], .quick-box, .app-card, .lx-chip, select')) return;
    c.dataset.cp = '1'; c.classList.add('tt-copy'); if (!c.title) c.title = tr('Click to copy');
  });
}
TT.mo = new MutationObserver((recs) => {
  const tables = new Set(), roots = new Set(), paged = new Set();
  for (const m of recs) {
    if (m.type === 'attributes') { // a screen's own search box hid or showed rows: the pages follow
      const t = m.target.tagName === 'TR' ? m.target.closest('table.t') : null;
      if (t?._tt?.paged) paged.add(t);
      continue;
    }
    const t = m.target.nodeType === 1 ? m.target.closest('table.t') : null;
    if (t) tables.add(t);
    for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches('table.t, .code') || n.querySelector('table.t, .code'))) roots.add(n);
  }
  if (!tables.size && !roots.size && !paged.size) return;
  const drawn = (t) => tables.has(t) || [...roots].some((r) => r.contains(t));
  roots.forEach(ttScan);
  tables.forEach((t) => { if (![...roots].some((r) => r.contains(t))) ttEnhance(t); });
  paged.forEach((t) => { if (t.isConnected && !drawn(t)) { t._tt.page = 0; ttPage(t); } });
  for (const pg of document.querySelectorAll('.tt-pager')) if (pg._table && !pg._table.isConnected) pg.remove(); // a pager whose table is gone
  if (TT.picked.size) ttPill();
  TT.mo.takeRecords();
});
TT.mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

addEventListener('hashchange', () => {
  // A list that is still on screen and is being returned to (an item was open beside it) keeps its page,
  // its order and its ticks in case it is drawn again; everything else is forgotten with its screen.
  const keep = new Map();
  for (const t of document.querySelectorAll('.main table.t')) {
    const st = t._tt, box = t.closest('.main');
    if (st && st.hash === location.hash && box.id !== 'main-old') keep.set(`${parseHash().path}#${[...box.querySelectorAll('table.t')].indexOf(t)}#${ttNCols(t)}`, ttMemo(st));
  }
  TT.sorts.clear(); TT.finds.clear(); TT.mem = keep;
  ttMenu(null);
  if (TT.adding) ttAdding(false); else ttClear();
});
// a phone turned on its side, a window made narrow or wide: the cards and their "Sort by" list come and go
TT_PHONE.addEventListener('change', () => document.querySelectorAll('table.t').forEach(ttEnhance));

// Before anything else hears the click. Select: a click in the tick box column ticks the row and never opens it.
// Add up: in Add up mode a click on a number picks it (and does not open the row); Ctrl/⌘+click does it any time.
document.addEventListener('click', (e) => {
  if (TT.menu && !e.target.closest('.tt-pop')) ttMenu(null); // a click anywhere else closes the Columns menu
  if (e.target.closest('.tt-pill, .modal-bg')) return;
  const tick = e.target.closest('table.t .tt-selc');
  if (tick) {
    e.stopPropagation();
    const box = $('input', tick);
    if (!box) { e.preventDefault(); return; }
    if (e.target !== box) { e.preventDefault(); box.checked = !box.checked; } // beside the box counts too
    ttTick(box, e.shiftKey);
    return;
  }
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
  // the other buttons of the tool bar, the Columns menu and the pager
  const btn = e.target.closest('.tt button, .tt-pager button'), table = btn?.closest('.tt, .tt-pager')._table, st = table?._tt;
  if (st) {
    if (btn.matches('.tt-colbtn')) ttMenu(TT.menu?.btn === btn ? null : btn);
    else if (btn.matches('[data-tt-showall]')) { st.hide.clear(); ttColsSave(table); ttEnhance(table); }
    else if (btn.matches('.tt-selbtn')) { st.sel = !st.sel; ttEnhance(table); }
    else if (btn.matches('.tt-xls')) ttExport(table);
    else if (btn.dataset.ttBulk === 'copy') ttCopyRows(table);
    else if (btn.dataset.ttBulk === 'xls') ttExport(table, true);
    else if (btn.dataset.ttBulk === 'clear') { [...st.picked].forEach((r) => ttMark(table, r, false)); ttBulk(table); }
    else if (btn.dataset.ttBulk === 'all') { ttRows(table).filter((r) => !r.hidden).forEach((r) => ttMark(table, r, true)); ttBulk(table); }
    else if (btn.dataset.ttPage) { // the next page starts at its top
      st.page += Number(btn.dataset.ttPage); ttPage(table); ttRemember(table);
      const top = ttBarOf(table) || ttWrap(table);
      if (top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start', behavior: ttCalm() ? 'auto' : 'smooth' });
    }
    TT.mo?.takeRecords();
    return;
  }
  const th = e.target.closest('table.t thead th.tt-s');
  if (th && !e.target.closest('input, button, a, select, label')) { ttHeadClick(th, e.shiftKey); return; }
  const code = e.target.closest('.tt-copy');
  if (code && !TT.adding && getSelection().isCollapsed) { ttCopy(ttText(code)); code.classList.remove('flash'); void code.offsetWidth; code.classList.add('flash'); }
});
// Our own lists and tick boxes (Sort by, Columns, rows per page, Select). They are heard here first and
// go no further, so a screen that watches its own boxes ("something was typed here") is not told about ours.
for (const type of ['input', 'change']) {
  document.addEventListener(type, (e) => {
    const el = e.target;
    if (!el.closest?.('.tt-sort, .tt-menu, .tt-pager, .tt-selc')) return;
    e.stopPropagation();
    const table = el.closest('.tt, .tt-pager')?._table, st = table?._tt;
    if (type !== 'change' || !st) return;
    if (el.closest('.tt-sort')) { const [col, dir] = el.value.split(':').map(Number); st.sort = el.value ? [{ col, dir }] : []; ttOrder(table); }
    else if (el.dataset.ttCol != null) { const i = Number(el.dataset.ttCol); if (el.checked) st.hide.delete(i); else st.hide.add(i); ttColsSave(table); ttEnhance(table); }
    else if (el.closest('.tt-size')) { st.size = Number(el.value); st.page = 0; ttPage(table); ttRemember(table); }
    TT.mo?.takeRecords();
  }, true);
}
document.addEventListener('input', (e) => {
  const inp = e.target.closest('.tt-find input');
  const table = inp?.closest('.tt')?._table;
  if (!table?._tt) return;
  table._tt.q = inp.value.trim();
  table._tt.page = 0; // what was found starts on its first page
  const key = ttKey(table);
  if (key) { if (table._tt.q) TT.finds.set(key, table._tt.q); else TT.finds.delete(key); }
  ttFilter(table);
  if (table._tt.sel) ttBulk(table);
  ttRemember(table);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && TT.menu) { e.preventDefault(); e.stopPropagation(); const b = TT.menu.btn; ttMenu(null); b.focus(); return; }
  const th = e.target.closest?.('table.t thead th.tt-s');
  if (th && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (TT.adding) { ttPickColumn(th); ttPill(); } else ttHeadClick(th, e.shiftKey); return; }
  const inFind = e.target.closest?.('.tt-find input');
  if (inFind && e.key === 'Escape' && inFind.value) { e.preventDefault(); e.stopPropagation(); inFind.value = ''; inFind.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (ttTyping(document.activeElement) || $('.modal-bg, .quick-bg') || !state.me || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && (TT.adding || TT.picked.size)) { e.preventDefault(); if (TT.adding) ttAdding(false); else ttClear(); return; }
  if (e.key === '/') {
    const box = [...document.querySelectorAll('#main .tt-find:not([hidden]) input, #main input[type=search], #main .card-h input.input')].find((i) => i.offsetParent !== null);
    if (box) { e.preventDefault(); box.focus(); box.select(); }
  }
});
