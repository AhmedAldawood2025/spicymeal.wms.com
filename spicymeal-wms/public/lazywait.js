'use strict';
/* SpicyMeal ERP — till sales and till closings from LazyWait (the restaurant tills). For the CFO and the administrator only.
   Four tabs: sales by branch and day, till closings, bringing in a file, and the setup (branches, payment types, booking).
   The server books the sales into the books once the CFO switches that on; this screen only brings data in and shows it.
   Helpers (amt, accLabel…) are in ledger.js. */

const LW_TABS = [['sales', 'Sales'], ['closings', 'Till closings'], ['import', 'Bring in a file'], ['setup', 'Setup']];
const lwBranch = (r) => `<span data-noi18n>${esc(r.branch_name || r.lw_name || r.name_en || r.lw_branch || '')}</span>${r.matched === false || (r.branch_id === null && r.lw_id) ? ' <span class="badge b-REJECTED">Not matched</span>' : ''}`;
const lwPeriod = (q, o, tab) => `<form class="card card-b no-print" id="lw-f"><div class="form-grid">
    <label class="f">From<input class="input" type="date" name="from" value="${esc(o.from)}" required></label><label class="f">To<input class="input" type="date" name="to" value="${esc(o.to)}" required></label>
    <label class="f">Branch<select class="input" name="branch"><option value="">All branches</option>${(o.all_branches || []).filter((b) => !b.ignored).map((b) => opt(b.lw_id, b.branch_name || b.name_en || b.lw_id, q.branch)).join('')}</select></label>
    ${tab === 'closings' ? `<label class="f">Show<select class="input" name="short">${opt('', 'All closings', q.short)}${opt('1', 'Only cash shortages', q.short)}</select></label>` : ''}
  </div><div class="row"><div class="grow"></div><button class="btn primary">Show</button></div></form>`;

async function TillSales(main, _p, q) {
  const tab = LW_TABS.some(([k]) => k === q.tab) ? q.tab : 'sales';
  const tabs = `<div class="seg no-print">${LW_TABS.map(([k, l]) => `<a class="${tab === k ? 'on' : ''}" href="#/lazywait?${qs({ tab: k, from: q.from || '', to: q.to || '', branch: q.branch || '' })}">${l}</a>`).join('')}</div>`;
  const top = (sub) => head('Till Sales (LazyWait)', sub, '');
  if (tab === 'import') return lwImport(main, top('Bring in sales and till closings from a LazyWait file. Nothing is saved until you confirm.') + tabs);
  if (tab === 'setup') return lwSetup(main, top('Which branch is which, where each payment type goes, and whether the sales are booked') + tabs);
  const o = await GET('/api/lazywait?' + qs({ from: q.from || '', to: q.to || '', branch: q.branch || '' }));
  const bookNote = o.settings.book ? `<div class="note"><span>Booked into the books from</span> <span data-noi18n>${fmtDate(o.settings.book_from)}</span>.</div>`
    : `<div class="note warn"><span>These sales are not in the books yet.</span> ${o.can.settings ? '<span>Switch booking on under Setup when the branches and payment types are right.</span>' : '<span>The CFO switches booking on.</span>'}</div>`;
  const warn = o.warnings.map((w) => `<div class="note warn"><span>${esc(w.text)}</span>${w.names ? `: <span data-noi18n>${esc(w.names.join(', '))}</span> · <a href="#/lazywait?tab=setup">Match them</a>` : ''}</div>`).join('');
  const last = o.last_import ? `<div class="muted"><span>Last brought in</span>: <span data-noi18n>${fmtDate(String(o.last_import.imported_at).slice(0, 10))} · ${fmtDate(o.last_import.date_from)} – ${fmtDate(o.last_import.date_to)}</span>${o.last_import.source === 'PUSH' ? ' · <span>automatic</span>' : ''}</div>` : '<div class="empty">Nothing brought in from LazyWait yet. Use “Bring in a file”.</div>';
  if (tab === 'closings') {
    const c = await GET('/api/lazywait/closings?' + qs({ from: o.from, to: o.to, branch: q.branch || '', short: q.short || '' }));
    const tenders = (x) => x.tenders.map((t) => `<div class="muted" data-noi18n>${esc(t.name)}: ${sar(t.amount_h)}</div>`).join('');
    main.innerHTML = top('Each shift closed at a till: what the system expected, what the cashier counted, and the difference') + tabs + `<div class="stack">${lwPeriod(q, o, tab)}
      <div class="tiles"><div class="card tile money-t"><div class="v">${sar(c.totals.sales_h)}</div><div class="l">Sales on these closings (SAR)</div></div>
        <div class="card tile money-t ${c.totals.short_h ? 'hot' : ''}"><div class="v">${sar(-c.totals.short_h)}</div><div class="l">Cash short (SAR)</div></div>
        <div class="card tile money-t"><div class="v">${sar(c.totals.over_h)}</div><div class="l">Cash over (SAR)</div></div>
        <div class="card tile"><div class="v" data-noi18n>${c.rows.length}</div><div class="l">Closings</div></div></div>
      <div class="card">${c.rows.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Day</th><th>Branch</th><th>Till and cashier</th><th class="num">Sales</th><th class="num">Cash expected</th><th class="num">Cash counted</th><th class="num">Cash short / over</th><th class="num">Cards</th><th class="num">Other payments</th><th>Reason given</th></tr></thead><tbody>
        ${c.rows.map((x) => `<tr class="${x.cash_diff_h < 0 ? 'warnrow' : ''}"><td class="nowrap" data-noi18n>${fmtDate(x.business_date)}</td><td>${lwBranch(x)}</td>
          <td><span data-noi18n>${esc(x.terminal || '')}</span><div class="muted" data-noi18n>${esc(x.opened_at || '')} → ${esc(x.closed_at || '')}</div><div class="muted" data-noi18n>${esc(x.closed_by || '')}</div></td>
          ${x.sales_h == null ? '<td colspan="6" class="muted">No amounts (moved over from the old till system)</td>' : `<td class="num">${amt(x.sales_h)}</td><td class="num">${amt(x.cash_system_h)}</td><td class="num">${amt(x.cash_counted_h)}</td><td class="num">${x.cash_diff_h ? amt(x.cash_diff_h) : '<span class="muted">—</span>'}</td>
          <td class="num">${amt(x.cards_system_h)}</td><td class="num">${amt(x.other_system_h)}${tenders(x)}</td>`}<td data-noi18n>${esc(x.reason || '')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No till closings in this period.</div>'}</div>
      <div class="muted"><span>Only cash is booked as short or over. Cards and other payments are booked as the tills recorded them and are settled when the bank receives them.</span></div></div>`;
  } else {
    const t = o.totals;
    main.innerHTML = top('Each branch’s sales by business day (04:00 to 04:00), as LazyWait recorded them') + tabs + `<div class="stack">${lwPeriod(q, o, tab)}${bookNote}${warn}${last}
      <div class="tiles"><div class="card tile money-t"><div class="v">${sar(t.net_h)}</div><div class="l">Net sales, before VAT (SAR)</div></div>
        <div class="card tile money-t"><div class="v">${sar(t.vat_h)}</div><div class="l">VAT (SAR)</div></div>
        <div class="card tile money-t"><div class="v">${sar(t.gross_h)}</div><div class="l">Gross sales (SAR)</div></div>
        <div class="card tile"><div class="v" data-noi18n>${t.orders.toLocaleString('en-US')}</div><div class="l">Orders</div></div>
        <div class="card tile money-t ${t.cash_diff_h < 0 ? 'hot' : ''}"><div class="v">${sar(t.cash_diff_h)}</div><div class="l">Cash short / over at closing (SAR)</div></div></div>
      ${o.branches.length > 1 ? `<div class="card"><div class="card-h"><h2>By branch</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Branch</th><th class="num">Days</th><th class="num">Orders</th><th class="num">Net sales</th><th class="num">VAT</th><th class="num">Gross</th><th class="num">Cash short / over</th></tr></thead><tbody>
        ${o.branches.map((b) => `<tr class="click" data-href="#/lazywait?${qs({ from: o.from, to: o.to, branch: b.lw_branch })}"><td>${lwBranch(b)}</td><td class="num" data-noi18n>${b.days}</td><td class="num" data-noi18n>${b.orders}</td><td class="num">${amt(b.net_h)}</td><td class="num">${amt(b.vat_h)}</td><td class="num"><b>${amt(b.gross_h)}</b></td><td class="num">${b.cash_diff_h ? amt(b.cash_diff_h) : '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      <div class="card"><div class="card-h"><h2>By day</h2></div>${o.rows.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Day</th><th>Branch</th><th class="num">Orders</th><th class="num">Net sales</th><th class="num">VAT</th><th class="num">Gross</th><th class="num">Not net or VAT</th><th class="num">Closed at the tills</th><th class="num">Cash short / over</th><th class="num">Refunds</th><th class="num">Voids</th></tr></thead><tbody>
        ${o.rows.map((r) => `<tr><td class="nowrap" data-noi18n>${fmtDate(r.business_date)}</td><td>${lwBranch(r)}</td><td class="num" data-noi18n>${r.order_count}</td><td class="num">${amt(r.net_h)}</td><td class="num">${amt(r.vat_h)}</td><td class="num"><b>${amt(r.gross_h)}</b></td>
          <td class="num">${Math.abs(r.gap_h) >= 100 ? `<span class="neg" data-noi18n>${sar(r.gap_h)}</span>` : '<span class="muted">—</span>'}</td><td class="num">${r.closings ? `${amt(r.closed_sales_h)}<div class="muted"><span data-noi18n>${r.closings}</span> <span>closing(s)</span></div>` : '<span class="muted">—</span>'}</td>
          <td class="num">${r.cash_diff_h ? amt(r.cash_diff_h) : '<span class="muted">—</span>'}</td><td class="num">${r.refund_count ? `<span data-noi18n>${r.refund_count} · ${sar(Math.abs(r.refunds_h))}</span>` : '<span class="muted">—</span>'}</td><td class="num">${r.void_count ? `<span data-noi18n>${r.void_count} · ${sar(Math.abs(r.voids_h))}</span>` : '<span class="muted">—</span>'}</td></tr>`).join('')}
        <tr class="total"><td colspan="2"><b>Total</b></td><td class="num" data-noi18n>${t.orders}</td><td class="num"><b>${amt(t.net_h)}</b></td><td class="num"><b>${amt(t.vat_h)}</b></td><td class="num"><b>${amt(t.gross_h)}</b></td><td class="num">${amt(t.gap_h)}</td><td class="num">${amt(t.closed_sales_h)}</td><td class="num">${amt(t.cash_diff_h)}</td><td></td><td></td></tr></tbody></table></div>` : '<div class="empty">No sales in this period.</div>'}</div>
      <div class="muted"><span>“Not net or VAT” is the part of gross sales that is neither the price before VAT nor the VAT (for example delivery charges). It is booked to an account of its own so it can be looked into.</span>
        <span>“Closed at the tills” differs from gross sales while a shift is still open, or when a shift spans more than one day.</span></div></div>`;
  }
  const f = $('#lw-f', main);
  if (f) f.onsubmit = (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(f)); location.hash = `#/lazywait?${qs({ tab, ...v })}`; };
  main.addEventListener('click', (e) => { const r = e.target.closest('tr[data-href]'); if (r) location.hash = r.dataset.href; });
}

// ───────────────────────── bringing in a file ─────────────────────────
async function lwImport(main, top) {
  const st = { data: null, file: null, res: null };
  const imports = await GET('/api/lazywait/imports');
  const draw = () => {
    const r = st.res, s = r?.summary;
    main.innerHTML = top + `<div class="stack">
      <div class="card card-b stack"><h3 style="margin:0"><span data-noi18n>1 · </span><span>Choose the file</span></h3>
        <div class="row nowrap"><label class="btn">${st.file ? 'Choose another file' : 'Choose a file'}<input type="file" id="lwfile" hidden accept=".json,application/json"></label>
          ${st.file ? `<b data-noi18n style="overflow-wrap:anywhere">${esc(st.file)}</b>` : '<span class="muted">No file chosen yet</span>'}</div>
        <div class="muted"><span>A LazyWait sales file (.json) with the branches’ daily sales and till closings. A day or closing that is already here is replaced, never counted twice, so a file can be brought in again safely.</span></div></div>
      ${r ? `<div class="card card-b stack" id="lwres"><h3 style="margin:0"><span data-noi18n>2 · </span><span>Check, then bring in</span></h3>
        <div class="tiles">${[['days', 'Branch days'], ['closings', 'Till closings'], ['added', 'New'], ['changed', 'Changed'], ['unchanged', 'Already here, the same']].map(([k, l]) => `<div class="card tile"><div class="v" data-noi18n>${s[k]}</div><div class="l">${l}</div></div>`).join('')}</div>
        ${s.date_from ? `<div class="muted"><span>Business days in the file:</span> <span data-noi18n>${fmtDate(s.date_from)} – ${fmtDate(s.date_to)}</span></div>` : ''}
        ${s.problems.length ? `<div class="note warn"><b>The file has problems and cannot be brought in:</b>${s.problems.slice(0, 20).map((p) => `<div data-noi18n>${esc(p)}</div>`).join('')}</div>` : ''}
        <div class="tbl-wrap"><table class="t"><thead><tr><th>LazyWait branch</th><th>Our branch</th><th class="num">Days</th><th class="num">Net sales</th><th class="num">VAT</th><th class="num">Gross</th><th class="num">Closings</th><th class="num">Cash short / over</th></tr></thead><tbody>
          ${r.branches.map((b) => `<tr class="${!b.branch_id && !b.ignored ? 'warnrow' : ''}"><td data-noi18n>${esc(b.name_en || b.lw_id)}</td><td>${b.ignored ? '<span class="muted">Not one of ours</span>' : b.branch_id ? `<span data-noi18n>${esc(b.branch_name)}</span>${b.new ? ' <span class="muted">(suggested)</span>' : ''}` : '<span class="badge b-REJECTED">Not matched</span>'}</td>
            <td class="num" data-noi18n>${b.days}</td><td class="num">${amt(b.net_h)}</td><td class="num">${amt(b.vat_h)}</td><td class="num">${amt(b.gross_h)}</td><td class="num" data-noi18n>${b.closings}</td><td class="num">${b.cash_diff_h ? amt(b.cash_diff_h) : '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>
        ${r.branches.some((b) => !b.branch_id && !b.ignored) ? '<div class="note">Branches that are not matched are brought in but not booked. Match them under Setup.</div>' : ''}
        <div class="row"><div class="grow"></div><button class="btn primary" id="lwgo" ${s.problems.length ? 'disabled' : ''}>Bring in</button></div></div>` : ''}
      <div class="card"><div class="card-h"><h2>Brought in before</h2></div>${imports.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>When</th><th>File</th><th>Business days</th><th class="num">Branch days</th><th class="num">Closings</th><th class="num">New</th><th class="num">Changed</th><th>By</th></tr></thead><tbody>
        ${imports.map((i) => `<tr><td class="nowrap" data-noi18n>${esc(String(i.imported_at).slice(0, 16).replace('T', ' '))}</td><td data-noi18n>${esc(i.file_name || '')}</td><td data-noi18n>${fmtDate(i.date_from)} – ${fmtDate(i.date_to)}</td><td class="num" data-noi18n>${i.day_count}</td><td class="num" data-noi18n>${i.closing_count}</td><td class="num" data-noi18n>${i.added_count}</td><td class="num" data-noi18n>${i.changed_count}</td><td>${i.source === 'PUSH' ? '<span>Automatic</span>' : `<span data-noi18n>${esc(i.by_name || '')}</span>`}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nothing brought in yet.</div>'}</div></div>`;
    $('#lwfile', main).onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      let data; try { data = JSON.parse(await file.text()); } catch { return toast('This file is not a LazyWait sales file', true); }
      st.data = data; st.file = file.name; st.res = null;
      try { st.res = await api('POST', '/api/lazywait/import', { data, file_name: file.name }); state.dirty = true; } catch (err) { st.file = null; st.data = null; toast(err.message, true); }
      draw(); $('#lwres', main)?.scrollIntoView({ behavior: 'smooth' });
    };
    const go = $('#lwgo', main);
    if (go) go.onclick = () => busy(go, async () => {
      await api('POST', '/api/lazywait/import', { data: st.data, file_name: st.file, confirm: true });
      state.dirty = false; toast('Till sales brought in'); location.hash = `#/lazywait?${qs({ from: st.res.summary.date_from, to: st.res.summary.date_to })}`;
    });
  };
  draw();
}

// ───────────────────────── setup ─────────────────────────
async function lwSetup(main, top) {
  const s = await GET('/api/lazywait/settings');
  const cfo = s.can.settings;
  const accOpt = (cur, def) => `<option value="">${esc(tr('Default'))}: ${esc(accLabel(def) || '')}</option>${s.accounts.map((a) => opt(a.id, accLabel(a), cur)).join('')}`;
  main.innerHTML = top + `<div class="stack">
    <form class="card" id="lw-br"><div class="card-h"><h2>Branches</h2><span class="muted">Which of our branches each LazyWait branch is. Sales of a branch that is not matched are kept but not booked.</span></div>
      ${s.branches.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>LazyWait branch</th><th>Our branch</th></tr></thead><tbody>
      ${s.branches.map((b) => `<tr><td><span data-noi18n>${esc(b.name_en || b.lw_id)}</span>${b.name_ar ? `<div class="muted" data-noi18n>${esc(b.name_ar)}</div>` : ''}</td>
        <td><select class="input" name="${esc(b.lw_id)}"><option value="">Not matched yet</option><option value="IGNORE" ${b.ignored ? 'selected' : ''}>Not one of our restaurants</option>${s.our_branches.map((x) => opt(x.id, x.branch_name, b.ignored ? '' : b.branch_id)).join('')}</select></td></tr>`).join('')}</tbody></table></div>
      <div class="card-b row"><div class="grow"></div><button class="btn primary">Save branches</button></div>` : '<div class="empty">The branches appear here after the first file is brought in.</div>'}</form>
    <form class="card" id="lw-tn"><div class="card-h"><h2>Payment types</h2><span class="muted">The account each card or other payment type is booked to until the money arrives: usually the bank account it is paid into, or an account for money to receive.</span></div>
      ${s.tenders.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Payment type</th><th class="num">Seen so far (SAR)</th><th>Booked to</th></tr></thead><tbody>
      ${s.tenders.map((t) => `<tr><td><span data-noi18n>${esc(t.name)}</span> <span class="muted">${t.kind === 'CARD' ? 'Card' : 'Other'}</span></td><td class="num">${amt(t.amount_h)}</td>
        <td>${cfo ? `<select class="input" data-ref="${esc(t.ref)}" data-noi18n>${accOpt(t.account_id, s.defaults[t.kind])}</select>` : `<span data-noi18n>${esc(accLabel(s.accounts.find((a) => a.id === t.account_id) || s.defaults[t.kind]) || '')}</span>`}</td></tr>`).join('')}</tbody></table></div>
      ${cfo ? '<div class="card-b row"><div class="grow"></div><button class="btn primary">Save payment types</button></div>' : '<div class="card-b muted">Only the CFO changes these.</div>'}` : '<div class="empty">Payment types appear here after till closings are brought in.</div>'}</form>
    <form class="card" id="lw-bk"><div class="card-h"><h2>Booking into the books</h2></div><div class="card-b stack">
      <div>${s.book ? `<b>On</b> · <span>from</span> <span data-noi18n>${fmtDate(s.book_from)}</span>` : '<b>Off</b> · <span>the sales are kept here only, and the statements show no sales.</span>'}</div>
      <div class="muted">When on, each branch’s day is booked as sales, VAT and till sales not yet closed; each till closing is booked as till cash, cards and other payments, and any cash shortage or extra. The Profit &amp; Loss, branch results and VAT return then include the sales, and accounts can see those statements.</div>
      ${cfo ? `<div class="form-grid"><label class="f">Book<select class="input" name="book">${opt('1', 'On', s.book ? '1' : '0')}${opt('0', 'Off', s.book ? '1' : '0')}</select></label>
        <label class="f">First business day to book<input class="input" type="date" name="book_from" value="${esc(s.book_from || s.first_day || '')}"></label></div>
        <div class="row"><div class="grow"></div><button class="btn primary">Save</button></div>` : '<div class="muted">Only the CFO switches booking on or off.</div>'}</div></form>
    <div class="card"><div class="card-h"><h2>Automatic daily push</h2></div><div class="card-b stack">
      <div class="muted">For when the system is reachable on the internet: a scheduled job can send each day’s sales by itself, with this key. Making a new key stops the old one.</div>
      <div>${s.push_key_at ? `<span>Key made on</span> <span data-noi18n>${fmtDate(String(s.push_key_at).slice(0, 10))}</span>` : '<span>No key yet.</span>'}</div>
      <div class="row"><div class="grow"></div><button class="btn" id="lw-key" type="button">Make a new key</button></div></div></div></div>`;
  const br = $('#lw-br', main);
  br.onsubmit = (e) => { e.preventDefault(); const b = $('button', br); busy(b, async () => {
    const rows = s.branches.map((x) => { const v = br.elements[x.lw_id].value; return { lw_id: x.lw_id, ignored: v === 'IGNORE', branch_id: v === 'IGNORE' ? '' : v }; });
    await api('PUT', '/api/lazywait/branches', { rows }); toast('Branches saved'); router(); }); };
  const tn = $('#lw-tn', main);
  tn.onsubmit = (e) => { e.preventDefault(); const b = $('button', tn); if (!b) return; busy(b, async () => {
    await api('PUT', '/api/lazywait/settings', { tenders: [...tn.querySelectorAll('select[data-ref]')].map((x) => ({ ref: x.dataset.ref, account_id: x.value })) }); toast('Payment types saved'); router(); }); };
  const bk = $('#lw-bk', main);
  bk.onsubmit = (e) => { e.preventDefault(); const b = $('button', bk); if (!b) return; const on = bk.elements.book.value === '1'; busy(b, async () => {
    await api('PUT', '/api/lazywait/settings', { book: on, book_from: bk.elements.book_from.value }); toast(on ? 'Till sales are booked' : 'Till sales are no longer booked'); router(); }); };
  $('#lw-key', main).onclick = async (e) => {
    if (s.push_key_at && !await modal({ title: 'Make a new key?', body: 'The old key stops working at once.', ok: 'Make a new key' })) return;
    busy(e.target, async () => { const r = await api('POST', '/api/lazywait/push-key');
      await modal({ title: 'The new key', body: `<div class="stack"><div>Copy this key now: it is not shown again.</div><code data-noi18n style="overflow-wrap:anywhere;user-select:all">${esc(r.key)}</code></div>`, ok: 'Done', cancel: 'Close' }); router(); });
  };
}
