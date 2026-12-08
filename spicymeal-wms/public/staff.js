'use strict';
/* SpicyMeal ERP — staff list (administrator only): people, where they work, who has left, and import from the owner's file. */

const stStatus = (s) => (s.status === 'LEFT' ? '<span class="badge b-DRAFT">Left</span>' : '<span class="badge b-RECEIVED">Active</span>');
const stNav = (cur) => `<div class="seg no-print" style="margin-bottom:14px">${[['#/staff', 'Staff list'], ['#/staff/import', 'Import from a file'], ['#/staff/imports', 'Import history']].map(([h, l]) => `<a href="${h}" class="${cur === h ? 'on' : ''}">${l}</a>`).join('')}</div>`;
const stCount = (title, list) => `<div class="card"><div class="card-h"><h2>${title}</h2></div><div class="tbl-wrap"><table class="t"><tbody>${list.map((x) => `<tr><td>${x.name ? esc(x.name) : '<span class="muted">Not recorded</span>'}</td><td class="num"><b>${x.n}</b></td></tr>`).join('')}</tbody></table></div></div>`;

async function Staff(main, _p, query) {
  const r = await GET('/api/staff?' + qs({ search: query.search || '', status: query.status || '', job: query.job || '', department: query.department || '', place: query.place || '' }));
  const s = r.summary, o = r.options;
  main.innerHTML = head('Staff', 'Everyone who works for the company. Only the administrator can open this.', `<a class="btn primary" href="#/staff/new">Add a person</a>${exportBtns()}`) + stNav('#/staff') + `<div class="stack">
    ${!s.total ? '<div class="note warn"><b>The staff list is empty.</b> <span>People are never invented: import your own staff file, or add each person by hand.</span> <a href="#/staff/import">Import from a file</a></div>' : `
    <div class="tiles">
      <div class="card tile"><div class="v">${s.active}</div><div class="l">Working now</div></div>
      <div class="card tile"><div class="v">${s.left}</div><div class="l">Left (records kept)</div></div>
      <div class="card tile"><div class="v">${s.by_place.length}</div><div class="l">Workplaces</div></div>
      <div class="card tile"><div class="v">${s.by_job.length}</div><div class="l">Jobs</div></div>
    </div>
    ${s.last_import ? `<div class="muted"><span>Last import</span>: <span data-noi18n>${esc(s.last_import.file_name)}</span> · ${fmtTime(s.last_import.imported_at)} · ${esc(s.last_import.by_name)}</div>` : ''}
    ${filterForm('sf', `<label class="f">Search<input class="input" name="search" value="${esc(query.search || '')}" placeholder="Number or name"></label>
      <label class="f">Job<select class="input" name="job">${opt('', 'All', query.job)}${o.jobs.map((j) => opt(j, j, query.job)).join('')}</select></label>
      <label class="f">Department<select class="input" name="department">${opt('', 'All', query.department)}${o.departments.map((d) => opt(d, d, query.department)).join('')}</select></label>
      <label class="f">Workplace<select class="input" name="place">${opt('', 'All', query.place)}${o.places.map((p) => opt(p.value, p.label, query.place)).join('')}</select></label>
      <label class="f">Status<select class="input" name="status">${opt('', 'Working now', query.status)}${opt('left', 'Left', query.status)}${opt('all', 'Everyone', query.status)}</select></label>`)}
    <div class="card"><div class="card-h"><h2><span>People</span> · <span data-noi18n>${r.staff.length}</span></h2></div>${r.staff.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Number</th><th>Name</th><th>Job</th><th>Department</th><th>Workplace</th><th>Status</th></tr></thead><tbody>
      ${r.staff.map((p) => `<tr data-href="#/staff/${p.id}" class="click"><td><b class="code" data-noi18n>${esc(p.staff_no)}</b></td><td data-noi18n>${esc(p.name)}${p.name_en ? `<div class="muted">${esc(p.name_en)}</div>` : ''}</td><td>${esc(p.job_title || '')}</td><td>${esc(p.department || '')}</td><td>${esc(p.place || '')}</td><td>${stStatus(p)}${p.left_on ? ` <span class="muted">${fmtDate(p.left_on)}</span>` : ''}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">Nothing matches.</div>'}</div>
    <div class="no-print" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;align-items:start">${stCount('Working now, by workplace', s.by_place)}${stCount('Working now, by job', s.by_job)}</div>`}</div>`;
  if ($('#sf', main)) onFilter(main, 'sf', '#/staff');
  clickRows(main);
  wireExport(main, 'staff', () => [{ name: 'Staff', header: ['Number', 'Name', 'Name in English', 'Job', 'Department', 'Workplace', 'Status', 'Left on', 'Note'], rows: r.staff.map((p) => [p.staff_no, p.name, p.name_en || '', p.job_title || '', p.department || '', p.place || '', p.status === 'LEFT' ? 'Left' : 'Active', p.left_on || '', p.note || '']) }]);
}

async function StaffDetail(main, { id }) {
  const p = await GET('/api/staff/' + id);
  const kv = (l, v) => `<div><div class="k">${l}</div><div class="v">${v || '<span class="muted">Not recorded</span>'}</div></div>`;
  main.innerHTML = head(`<span data-noi18n>${esc(p.name)}</span>`, `<span class="code" data-noi18n>${esc(p.staff_no)}</span> · ${stStatus(p)}`, `<a class="btn" href="#/staff">Staff list</a><a class="btn" href="#/staff/${p.id}/edit">Edit</a>${p.status === 'LEFT' ? '<button class="btn" id="back">Working again</button>' : '<button class="btn danger" id="left">Mark as left</button>'}`) + `<div class="stack">
    ${p.status === 'LEFT' ? `<div class="note warn"><b><span>Left on</span> ${fmtDate(p.left_on)}.</b> ${p.left_reason ? `<span data-noi18n>${esc(p.left_reason)}</span>` : ''} <span>The record is kept and is never deleted.</span></div>` : ''}
    <div class="card card-b doc"><div class="form-grid">${kv('Number', `<span class="code" data-noi18n>${esc(p.staff_no)}</span>`)}${kv('Name', `<span data-noi18n>${esc(p.name)}</span>`)}${kv('Name in English', p.name_en ? `<span data-noi18n>${esc(p.name_en)}</span>` : '')}
      ${kv('Job', esc(p.job_title || ''))}${kv('Department', esc(p.department || ''))}${kv('Workplace', p.place ? `${esc(p.place)}${p.branch_id ? ' <span class="muted">(branch)</span>' : ''}` : '')}${kv('Note', p.note ? `<span data-noi18n>${esc(p.note)}</span>` : '')}</div></div>
    <div class="card"><div class="card-h"><h2>History</h2></div>${p.history.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>When</th><th>By</th><th>What changed</th></tr></thead><tbody>
      ${p.history.map((h) => `<tr><td>${fmtTime(h.at)}</td><td>${esc(h.by_name || '')}</td><td>${esc(h.summary)}${(h.details?.changes || []).map((c) => `<div class="muted"><span>${esc(c.field)}</span>: <span data-noi18n>${esc(c.from ?? '—')} → ${esc(c.to ?? '—')}</span></div>`).join('')}${h.details?.reason ? `<div class="muted" data-noi18n>${esc(h.details.reason)}</div>` : ''}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">No history yet.</div>'}</div></div>`;
  const left = $('#left', main), back = $('#back', main);
  if (left) left.onclick = async () => {
    const v = await formModal({ title: 'Mark as left', ok: 'Mark as left', note: '<div class="muted" style="margin-bottom:10px">The person stays in the records with everything recorded about them. They only stop appearing among the people working now.</div>',
      fields: [{ name: 'left_on', label: 'Last day', type: 'date', value: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }), required: true }, { name: 'reason', label: 'Reason (optional)', full: true }] });
    if (!v) return;
    try { await api('POST', `/api/staff/${p.id}/leave`, v); toast('Saved'); router(); } catch (e) { toast(e.message, true); }
  };
  if (back) back.onclick = async () => {
    const v = await formModal({ title: 'Working again', ok: 'Save', fields: [{ name: 'reason', label: 'Reason', required: true, full: true }] });
    if (!v) return;
    try { await api('POST', `/api/staff/${p.id}/return`, v); toast('Saved'); router(); } catch (e) { toast(e.message, true); }
  };
}

async function StaffForm(main, { id }) {
  const [o, p] = await Promise.all([GET('/api/staff/options'), id ? GET('/api/staff/' + id) : null]);
  const v = p || {}, dl = (n, list) => `<datalist id="${n}">${list.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>`;
  main.innerHTML = head(p ? 'Edit person' : 'Add a person', p ? `<span class="code" data-noi18n>${esc(p.staff_no)}</span>` : 'Enter only what you know. Anything left empty stays empty.', `<a class="btn" href="${p ? '#/staff/' + p.id : '#/staff'}">Cancel</a>`) + `
    <form class="card card-b" id="stf"><div class="form-grid">
      <label class="f">Staff number<input class="input" name="staff_no" required maxlength="20" value="${esc(v.staff_no || '')}" dir="ltr" autocomplete="off"></label>
      <label class="f">Name<input class="input" name="name" required maxlength="120" value="${esc(v.name || '')}" autocomplete="off"></label>
      <label class="f">Name in English (optional)<input class="input" name="name_en" maxlength="120" value="${esc(v.name_en || '')}" autocomplete="off"></label>
      <label class="f">Job<input class="input" name="job_title" maxlength="80" list="stjobs" value="${esc(v.job_title || '')}" autocomplete="off"></label>
      <label class="f">Department<input class="input" name="department" maxlength="80" list="stdeps" value="${esc(v.department || '')}" autocomplete="off"></label>
      <label class="f">Works at<select class="input" name="branch_id" id="stbr">${opt('', 'Not a branch', v.branch_id || '')}${o.branches.filter((b) => b.active || b.id === v.branch_id).map((b) => opt(b.id, b.branch_name, v.branch_id || '')).join('')}</select></label>
      <label class="f" id="stwpl">Other workplace (head office, call center…)<input class="input" name="workplace" maxlength="80" list="stwps" value="${esc(v.workplace || '')}" autocomplete="off"></label>
      <label class="f full">Note (optional)<textarea class="input" name="note" rows="2" maxlength="500">${esc(v.note || '')}</textarea></label>
    </div>${dl('stjobs', o.jobs)}${dl('stdeps', o.departments)}${dl('stwps', o.workplaces)}
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn primary">Save</button></div></form>`;
  const br = $('#stbr', main), sync = () => { $('#stwpl', main).hidden = !!br.value; };
  br.onchange = sync; sync();
  $('#stf', main).oninput = () => { state.dirty = true; };
  $('#stf', main).onsubmit = (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    if (body.branch_id) body.workplace = '';
    busy(e.submitter, async () => { const r = p ? await api('PUT', '/api/staff/' + p.id, body) : await api('POST', '/api/staff', body); state.dirty = false; toast('Saved'); location.hash = '#/staff/' + r.id; });
  };
}

// The file is read in the browser; only the rows are sent to the system, and only when you confirm.
function stRows(data) {
  let list = Array.isArray(data) ? data : data && typeof data === 'object' ? (Array.isArray(data.people) ? data.people : Array.isArray(data.staff) ? data.staff : [data]) : null;
  if (!list) throw new Error('This file is not a staff list');
  const pick = (o, keys) => { for (const k of keys) if (o[k] != null && String(o[k]).trim() !== '') return o[k]; return ''; };
  return list.map((o) => (o && typeof o === 'object' ? { staff_no: pick(o, ['staff_no', 'no', 'number', 'employee_no']), name: pick(o, ['name', 'n', 'a', 'name_ar']), name_en: pick(o, ['name_en']), job_title: pick(o, ['job_title', 'job', 'j']), location: pick(o, ['location', 'workplace', 'branch', 'l']), department: pick(o, ['department', 'd']) } : o));
}
async function StaffImport(main) {
  const OUT = { CREATED: ['New', 'b-RECEIVED'], UPDATED: ['Will change', 'b-SUBMITTED'], UNCHANGED: ['No change', 'b-DRAFT'], REJECTED: ['Not imported', 'b-REJECTED'] };
  let rows = null, fileName = '', places = {};
  main.innerHTML = head('Import staff from a file', 'Adds new people and updates changed details. It never removes anyone and never changes who has left.', '') + stNav('#/staff/import') + `<div class="stack">
    <div class="card card-b"><label class="f">Staff file (.json)<input class="input" type="file" id="stfile" accept=".json,application/json"></label>
      <div class="muted" style="margin-top:8px">The file stays on this computer until you press Import. Each person needs a number and a name; job, workplace and department are optional.</div></div>
    <div id="stprev"></div></div>`;
  const box = $('#stprev', main);
  const preview = async () => {
    let ev;
    try { ev = await api('POST', '/api/staff/import', { file_name: fileName, rows, places }); } catch (e) { box.innerHTML = `<div class="note bad">${esc(e.message)}</div>`; return; }
    const s = ev.summary, bad = ev.rows.filter((r) => r.outcome === 'REJECTED'), ch = ev.rows.filter((r) => r.outcome === 'UPDATED'), nw = ev.rows.filter((r) => r.outcome === 'CREATED');
    box.innerHTML = `<div class="stack">
      <div class="tiles"><div class="card tile"><div class="v">${s.created}</div><div class="l">New people</div></div><div class="card tile"><div class="v">${s.updated}</div><div class="l">Will change</div></div><div class="card tile"><div class="v">${s.unchanged}</div><div class="l">No change</div></div><div class="card tile"><div class="v">${s.rejected}</div><div class="l">Not imported</div></div></div>
      ${s.not_in_file ? `<div class="note"><span data-noi18n>${s.not_in_file}</span> <span>people already in the system are not in this file. They are left exactly as they are.</span></div>` : ''}
      ${ev.unknown_places.length ? `<div class="card"><div class="card-h"><h2>Where do these workplaces belong?</h2></div><div class="card-b"><div class="muted" style="margin-bottom:10px">These names in the file do not match a branch in the system. Choose the branch, or say it is not a branch. The choice is remembered for next time.</div>
        <div class="form-grid">${ev.unknown_places.map((u) => `<label class="f"><span><span data-noi18n>${esc(u.name)}</span> · <span data-noi18n>${u.rows}</span></span><select class="input stpl" data-k="${esc(u.key)}"><option value="">Choose…</option><option value="0">Not a branch (keep the name)</option>${ev.branches.map((b) => `<option value="${b.id}">${esc(b.branch_name)}</option>`).join('')}</select></label>`).join('')}</div></div></div>` : ''}
      ${bad.length ? `<div class="card"><div class="card-h"><h2>Not imported</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Row</th><th>Number</th><th>Why</th></tr></thead><tbody>${bad.map((r) => `<tr><td data-noi18n>${r.row_number}</td><td data-noi18n>${esc(r.staff_no || '')}</td><td>${r.errors.map(esc).join('<br>')}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      ${ch.length ? `<div class="card"><div class="card-h"><h2>Will change</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Number</th><th>Name</th><th>What changes</th></tr></thead><tbody>${ch.map((r) => `<tr><td data-noi18n>${esc(r.staff_no)}</td><td data-noi18n>${esc(r.name)}</td><td>${r.changes.map((c) => `<div><span>${esc(c.field)}</span>: <span data-noi18n>${esc(c.from ?? '—')} → ${esc(c.to ?? '—')}</span></div>`).join('')}${r.left ? '<div class="muted">Marked as left — stays that way.</div>' : ''}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      ${nw.length ? `<div class="card"><div class="card-h"><h2>New people</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Number</th><th>Name</th><th>Job</th><th>Department</th><th>Workplace</th></tr></thead><tbody>${nw.map((r) => `<tr><td data-noi18n>${esc(r.staff_no)}</td><td data-noi18n>${esc(r.name)}</td><td>${esc(r.job_title || '')}</td><td>${esc(r.department || '')}</td><td>${esc(r.place || '')}${r.pending ? ' <span class="badge b-SUBMITTED">To choose</span>' : ''}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      <div class="row" style="justify-content:flex-end"><button class="btn primary" id="stgo" ${ev.unknown_places.length || s.created + s.updated + s.unchanged === 0 ? 'disabled' : ''}>Import</button></div></div>`;
    for (const sel of $$('.stpl', box)) sel.onchange = () => { if (sel.value === '') delete places[sel.dataset.k]; else places[sel.dataset.k] = Number(sel.value); if ($$('.stpl', box).every((x) => x.value !== '')) preview(); };
    $('#stgo', box).onclick = (e) => busy(e.target, async () => {
      if (!(await modal({ title: 'Import this file?', body: `<span data-noi18n>${s.created}</span> <span>new</span> · <span data-noi18n>${s.updated}</span> <span>changed</span> · <span data-noi18n>${s.rejected}</span> <span>not imported</span>`, ok: 'Import' }))) return;
      await api('POST', '/api/staff/import', { file_name: fileName, rows, places, confirm: true }); toast('Imported'); location.hash = '#/staff';
    });
  };
  $('#stfile', main).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    box.innerHTML = '';
    try {
      if (f.size > 1.5 * 1024 * 1024) throw new Error('The file is too large (at most 1.5 MB)');
      rows = stRows(JSON.parse(await f.text())); fileName = f.name; places = {};
    } catch (err) { box.innerHTML = `<div class="note bad">${esc(err instanceof SyntaxError ? 'This file could not be read. It must be a .json staff list.' : err.message)}</div>`; return; }
    preview();
  };
}

async function StaffImports(main) {
  const r = await GET('/api/staff/imports');
  main.innerHTML = head('Import history', 'Every staff file that was imported', '') + stNav('#/staff/imports') + `<div class="card">${r.imports.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>When</th><th>By</th><th>File</th><th class="num">Rows</th><th class="num">New</th><th class="num">Changed</th><th class="num">No change</th><th class="num">Not imported</th></tr></thead><tbody>
    ${r.imports.map((i) => `<tr><td>${fmtTime(i.imported_at)}</td><td>${esc(i.by_name)}</td><td data-noi18n>${esc(i.file_name)}</td><td class="num">${i.total_rows}</td><td class="num">${i.created_count}</td><td class="num">${i.updated_count}</td><td class="num">${i.unchanged_count}</td><td class="num">${i.rejected_count}</td></tr>`).join('')}
    </tbody></table></div>` : '<div class="empty">No file has been imported yet.</div>'}</div>`;
}
