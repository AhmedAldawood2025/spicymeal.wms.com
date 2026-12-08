'use strict';
/* SpicyMeal ERP — owner dashboard and branch scorecard. */

const pctChange = (now, before) => (before ? Math.round(((now - before) / before) * 100) : null);
// "good" says which direction is good news: 'up' for sales, 'down' for costs and losses.
function deltaTag(now, before, good) {
  const p = pctChange(now, before);
  if (p === null) return '<span class="muted">No figure last month</span>';
  if (p === 0) return '<span class="muted">Same as last month</span>';
  const cls = (p > 0) === (good === 'up') ? 'pos' : 'neg';
  return `<span class="${cls}" data-noi18n>${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span> <span class="muted">vs last month</span>`;
}
function trendChart(trend) {
  const max = Math.max(1, ...trend.map((d) => d.value_h)), W = 14 * 44, H = 150;
  return `<svg class="trend" viewBox="0 0 ${W} ${H + 26}" role="img" aria-label="Value issued per day" data-noi18n>
    ${trend.map((d, i) => { const h = Math.round((d.value_h / max) * H); return `<g><title>${fmtDate(d.date)} · SAR ${sar(d.value_h)} · ${d.orders}</title>
      <rect x="${i * 44 + 7}" y="${H - h}" width="30" height="${Math.max(h, 1)}" rx="3" class="${i === trend.length - 1 ? 'today' : ''}"/>
      <text x="${i * 44 + 22}" y="${H + 16}" text-anchor="middle">${d.date.slice(8)}</text></g>`; }).join('')}</svg>`;
}
async function OwnerDashboard(main) {
  const d = await GET('/api/dashboard');
  const fig = (label, k, good, href) => `<a class="card tile money-t" href="${href}"><div class="v">${sar(d.now[k])}</div><div class="l">${label}</div><div class="delta">${deltaTag(d.now[k], d.before[k], good)}</div></a>`;
  const w = d.waiting, adm = state.me.role === 'ADMIN';
  const wait = [[w.purchase_orders, 'Purchase orders waiting for approval', '#/po'], [w.payments_owner, 'Payments waiting for the administrator', '#/requests?status=APPROVED'],
    [w.payments_cfo, 'Payment requests waiting for the CFO', adm ? '#/requests?status=SUBMITTED' : '#/requests?status=SUBMITTED'], [w.branch_orders, 'Branch orders not yet accepted', ''], [w.maintenance_open, 'Maintenance jobs open', '']];
  main.innerHTML = head('Dashboard', `${monthName(d.month)} · this month so far, compared with the same days last month`, '<a class="btn" href="#/scorecard">Branch scorecard</a><button class="btn" data-print>Print / PDF</button>') + `<div class="stack">
    <div class="tiles">
      ${fig('Issued to branches (SAR)', 'issued_h', 'up', adm ? '#/scorecard' : '#/summary')}
      ${fig('Bought from suppliers (SAR)', 'purchases_h', 'down', adm ? '#/po' : '#/invoices')}
      ${fig('Written off (SAR)', 'written_off_h', 'down', '#/losses')}
      ${fig('Branch waste (SAR)', 'branch_waste_h', 'down', '#/branch-stock')}
      ${fig('Maintenance (SAR)', 'maintenance_h', 'down', adm ? '#/dashboard' : '#/maint-costs')}
      <div class="card tile money-t"><div class="v">${sar(d.stock_value_h)}</div><div class="l">Stock on hand today (SAR)</div></div>
      <a class="card tile money-t ${d.overdue_h ? 'hot' : ''}" href="${adm ? '#/dashboard' : '#/payables'}"><div class="v">${sar(d.owed_h)}</div><div class="l">Owed to suppliers (SAR)</div><div class="delta">${d.overdue_h ? `<span class="neg"><span>Overdue</span>: <span data-noi18n>SAR ${sar(d.overdue_h)}</span></span>` : '<span class="muted">Nothing overdue</span>'}</div></a>
    </div>
    ${d.missing_costs ? '<div class="note warn no-print">Some items have no cost price, so the money figures are lower than the truth. Accounts can add the prices in Item Costs.</div>' : ''}
    <div class="grid2">
      <div class="card"><div class="card-h"><h2>Issued to branches, last 14 days</h2></div><div class="card-b">${trendChart(d.trend)}</div></div>
      <div class="card"><div class="card-h"><h2>Waiting for someone</h2></div><table class="t compact"><tbody>
        ${wait.map(([n, l, href]) => `<tr class="${n && href ? 'click' : ''}" ${n && href ? `data-href="${href}"` : ''}><td>${l}</td><td class="num"><b class="${n ? '' : 'muted'}">${n}</b></td></tr>`).join('')}</tbody></table></div>
    </div>
    <div class="grid2">
      <div class="card"><div class="card-h"><h2>Top branches this month</h2><a class="btn sm no-print" href="#/scorecard">Scorecard</a></div>
        ${d.top_branches.length ? `<table class="t compact"><tbody>${d.top_branches.map((b) => `<tr><td><b>${esc(b.branch_name)}</b></td><td class="num">${sar(b.total_value_h)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">No valued issues yet this month.</div>'}</div>
      <div class="card"><div class="card-h"><h2>Budgets this month</h2></div>
        ${d.budgets.length ? `<table class="t compact"><tbody>${d.budgets.map((a) => `<tr><td><b>${a.label}</b><div class="bbar ${a.over ? 'over' : a.used_pct >= 85 ? 'near' : ''}"><i style="width:${Math.min(a.used_pct ?? 0, 100)}%"></i></div></td>
          <td class="num"><span class="${a.over ? 'neg' : ''}" data-noi18n>${a.used_pct ?? 0}%</span><div class="muted" data-noi18n>${sar(a.spent_h + a.on_order_h)} / ${sar(a.budget_h)}</div></td></tr>`).join('')}</tbody></table>` : '<div class="empty">No budgets set yet. The CFO sets them in Budgets.</div>'}</div>
    </div></div>`;
  clickRows(main);
  $('[data-print]', main).onclick = () => window.print();
}

const scoreClass = (s) => (s == null ? '' : s >= 85 ? 'sc-good' : s >= 65 ? 'sc-mid' : 'sc-bad');
async function BranchScorecard(main, _p, query) {
  const s = await GET('/api/scorecard?' + qs({ from: query.from || '', to: query.to || '' }));
  const lost = (r) => { const o = []; if (r.lost.waste) o.push(['Waste', r.lost.waste]); if (r.lost.differences) o.push(['Delivery differences', r.lost.differences]); if (r.lost.no_count) o.push(['No stock count', r.lost.no_count]); if (r.lost.rejected) o.push(['Rejected orders', r.lost.rejected]);
    return o.map(([l, n]) => `<span class="lost"><span>${l}</span> <span data-noi18n>−${n}</span></span>`).join(' ') || '<span class="muted">—</span>'; };
  main.innerHTML = head('Branch Scorecard', `${fmtDate(s.from)} – ${fmtDate(s.to)} · best first`, exportBtns()) + `<div class="stack">
    ${filterForm('scf', `<label class="f">From<input class="input" type="date" name="from" value="${s.from}"></label><label class="f">To<input class="input" type="date" name="to" value="${s.to}" max="${state.me.today}"></label>`)}
    <div class="tiles"><div class="card tile"><div class="v">${s.average ?? '—'}</div><div class="l">Average score</div></div>
      <div class="card tile money-t"><div class="v">${sar(s.totals.value_h)}</div><div class="l">Received by branches (SAR)</div></div>
      <div class="card tile money-t"><div class="v">${sar(s.totals.waste_h)}</div><div class="l">Branch waste (SAR)</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>#</th><th>Branch</th><th class="num">Score</th><th>Points lost</th><th class="num">Received SAR</th><th class="num">Waste SAR</th><th class="num">Waste %</th><th class="num">Deliveries with a difference</th><th class="num">Stock counts</th><th class="num">Rejected orders</th><th class="num">Maintenance requests</th></tr></thead><tbody>
      ${s.branches.map((r, i) => `<tr class="${r.score == null ? 'dim' : ''}"><td class="muted">${r.score == null ? '' : i + 1}</td><td><b>${esc(r.branch_name)}</b></td>
        <td class="num">${r.score == null ? '<span class="muted" style="white-space:nowrap">No activity</span>' : `<span class="score ${scoreClass(r.score)}" data-noi18n>${r.score}</span>`}</td><td>${r.score == null ? '' : lost(r)}</td>
        <td class="num">${sar(r.value_h)}</td><td class="num">${r.waste_h ? sar(r.waste_h) : '—'}</td><td class="num ${r.waste_pct > s.waste_free_pct ? 'neg' : ''}" data-noi18n>${r.waste_pct == null ? '—' : r.waste_pct + '%'}</td>
        <td class="num ${r.deliveries_with_diff ? 'neg' : ''}" data-noi18n>${r.deliveries_with_diff} / ${r.deliveries}</td><td class="num ${r.counts ? '' : 'neg'}">${r.counts}</td><td class="num">${r.rejected || '—'}</td><td class="num">${r.maintenance || '—'}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="card card-b muted">How the score works: every branch starts at 100. It loses up to 30 points for waste above ${s.waste_free_pct}% of what it received, up to 30 for deliveries where it reported a difference, 20 if it did not count its stock at least once every 30 days, and 5 for each order the warehouse had to reject (20 at most).</div></div>`;
  onFilter(main, 'scf', '#/scorecard');
  wireExport(main, `branch-scorecard-${s.to}`, () => [{ name: 'Scorecard', title: `Branch scorecard ${s.from} to ${s.to}`, header: ['Rank', 'Branch', 'Score', 'Received SAR', 'Waste SAR', 'Waste %', 'Deliveries', 'With a difference', 'Stock counts', 'Rejected orders', 'Maintenance requests'],
    rows: s.branches.map((r, i) => [r.score == null ? '' : i + 1, r.branch_name, r.score ?? '', sarNum(r.value_h), sarNum(r.waste_h), r.waste_pct ?? '', r.deliveries, r.deliveries_with_diff, r.counts, r.rejected, r.maintenance]) }]);
}
