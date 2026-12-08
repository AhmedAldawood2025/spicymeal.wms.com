'use strict';
// Schedules (stage 3 of the staff module, administrator only): the plan as it was loaded from the
// owner's file, seen by person or by branch, changed one day at a time with a change log, and printed.
const SC_JOB = { CASHIER: 'Cashiers', SUPPORT: 'Support services', AGENT: 'Call center' };
const SC_JOB1 = { CASHIER: 'Cashier', SUPPORT: 'Support services', AGENT: 'Call center agent' };
const SC_KIND = { D: 'Day', N: 'Evening', DN: 'Full day', SB: 'Standby', SP: 'As support' };
const SC_FOR = { BRANCH: 'Branches', CALLCENTER: 'Call center' };
const SC_DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SC_DOW3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const scDow = (iso) => new Date(iso + 'T00:00:00Z').getUTCDay();
const scDM = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const scGo = (id, q) => { location.hash = `#/staff/schedules/${id}?${qs(q)}`; };
const scWeeks = (days) => { const w = []; for (let i = 0; i < days.length; i += 7) w.push(days.slice(i, i + 7)); return w; };
const scWho = (p) => `<span class="code" data-noi18n>${esc(p.staff_no)}</span> <span data-noi18n>${esc(p.name)}</span>`;
const scFirst = (p) => `<span class="code" data-noi18n>${esc(p.staff_no)}</span> <span data-noi18n>${esc(String(p.name).trim().split(/\s+/)[0] || '')}</span>`;
const scChip = (s, who) => `<div class="sc-k sc-${s.kind}"${s.note ? ` title="${esc(s.note)}"` : ''}><b>${SC_KIND[s.kind]}</b>${who ? ' ' + who : s.place_label ? ` <span data-noi18n>${esc(s.place_label)}</span>` : ''}${s.note ? '<i class="sc-dot" data-noi18n>•</i>' : ''}</div>`;
const scSaid = (l) => (l && l.length ? l.map((s) => `<span class="sc-k sc-${s.kind}"><b>${SC_KIND[s.kind]}</b>${s.place_label ? ` <span data-noi18n>${esc(s.place_label)}</span>` : ''}${s.from && s.to ? ` <span data-noi18n>${esc(s.from)}–${esc(s.to)}</span>` : ''}</span>`).join(' ') : '<span class="sc-k sc-off">Day off</span>');

async function StaffSchedules(main) {
  const r = await GET('/api/schedules');
  const row = (s) => `<tr><td><a href="#/staff/schedules/${s.id}"><b data-noi18n>${esc(s.name)}</b></a></td><td>${SC_FOR[s.kind]}</td><td>${fmtDate(s.start_date)} – ${fmtDate(s.end_date)}</td><td class="num">${s.version}</td><td class="num">${s.people}</td><td class="num">${s.shifts}</td>
    <td>${s.status === 'ARCHIVED' ? '<span class="badge b-DRAFT">Put away</span>' : '<span class="badge b-RECEIVED">In use</span>'}</td><td>${fmtTime(s.updated_at)}</td></tr>`;
  main.innerHTML = head('Schedules', 'Who works where on which day. A schedule is loaded from your own plan file exactly as it is, and every change after that is kept in its change log.', '<a class="btn primary" href="#/staff/schedules/import">Load a schedule file</a>') + stNav('#/staff/schedules') + `<div class="card">
    ${r.schedules.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Schedule</th><th>For</th><th>Days</th><th class="num">Version</th><th class="num">People</th><th class="num">Shifts</th><th>Status</th><th>Last change</th></tr></thead><tbody>${r.schedules.map(row).join('')}</tbody></table></div>`
    : '<div class="empty">No schedule is loaded yet. Use "Load a schedule file" to bring in your current plan.</div>'}</div>`;
}

// ───────────────────────── loading a file ─────────────────────────
async function ScheduleImport(main) {
  let plan = null, file = '', choices = {}, agents = {};
  main.innerHTML = head('Load a schedule file', 'Brings in a schedule exactly as it is in the file. Nothing is worked out, filled in or corrected.', '<a class="btn" href="#/staff/schedules">Back</a>') + stNav('#/staff/schedules') + `<div class="stack">
    <div class="card card-b"><label class="f">Schedule file (.json)<input class="input" type="file" id="scf" accept=".json,application/json"></label>
      <div class="muted" style="margin-top:8px">Either the cashier and support services plan, or the call center plan. The file stays on this computer until you press Load.</div></div><div id="scprev"></div></div>`;
  const box = $('#scprev', main);
  const preview = async () => {
    let ev;
    try { ev = await api('POST', '/api/schedules/import', { plan_text: plan, file_name: file, choices, agents }); } catch (e) { box.innerHTML = `<div class="note bad">${esc(e.message)}</div>`; return; }
    const s = ev.summary, total = s.jobs.reduce((a, j) => a + j.shifts, 0) || Object.values(s.by_kind).reduce((a, b) => a + b, 0);
    for (const a of ev.agents) if (!a.staff_id && a.suggested && !(a.name in agents)) agents[a.name] = '';
    box.innerHTML = `<div class="stack">
      <div class="tiles"><div class="card tile"><div class="v" data-noi18n>${s.start ? scDM(s.start) + ' – ' + scDM(s.end) : '—'}</div><div class="l">Days (${s.days})</div></div><div class="card tile"><div class="v">${s.version}</div><div class="l">Version</div></div>
        ${s.jobs.map((j) => `<div class="card tile"><div class="v">${j.people}</div><div class="l">${SC_JOB[j.job]}</div></div>`).join('')}<div class="card tile"><div class="v">${total}</div><div class="l">Shifts</div></div>
        ${s.kind === 'BRANCH' ? `<div class="card tile"><div class="v">${s.places}</div><div class="l">Branches</div></div><div class="card tile"><div class="v">${s.changes}</div><div class="l">Entries in the change log</div></div>` : ''}</div>
      <div class="card card-b"><div class="row" style="gap:8px;flex-wrap:wrap"><span>Shifts in the file:</span>${Object.entries(s.by_kind).map(([k, n]) => `<span class="sc-k sc-${k}"><b>${SC_KIND[k]}</b> <span data-noi18n>${n}</span></span>`).join('')}</div></div>
      ${ev.errors.length ? `<div class="card"><div class="card-h"><h2>This must be put right before the file can be loaded</h2></div><div class="tbl-wrap"><table class="t"><tbody>${ev.errors.map((x) => `<tr><td>${esc(x)}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      ${ev.unknown_places.length ? `<div class="card"><div class="card-h"><h2>Where do these workplaces belong?</h2></div><div class="card-b"><div class="muted" style="margin-bottom:10px">These names in the file do not match a branch in the system. Choose the branch, or say it is not a branch. The choice is remembered for next time.</div>
        <div class="form-grid">${ev.unknown_places.map((u) => `<label class="f"><span data-noi18n>${esc(u.name)}</span><select class="input scpl" data-k="${esc(u.key)}"><option value="">Choose…</option><option value="0">Not a branch (keep the name)</option>${ev.branches.map((b) => `<option value="${b.id}">${esc(b.branch_name)}</option>`).join('')}</select></label>`).join('')}</div></div></div>` : ''}
      ${ev.agents.length ? `<div class="card"><div class="card-h"><h2>Who is each person in the file?</h2></div><div class="card-b"><div class="muted" style="margin-bottom:10px">The file has first names only, so each one must be matched to a person in the staff list. Where exactly one person has that name the system suggests them; please check every line.</div>
        <div class="form-grid">${ev.agents.map((a, i) => `<label class="f"><span data-noi18n>${esc(a.name)}</span><select class="input scag" data-i="${i}"><option value="">Choose…</option>${ev.staff.map((x) => `<option value="${x.id}" ${String(a.staff_id ?? agents[a.name] ?? '') === String(x.id) ? 'selected' : ''} data-noi18n>${esc(x.staff_no)} — ${esc(x.name)}${a.suggested === x.id ? ' ★' : ''}</option>`).join('')}</select>
          ${a.suggested && !a.staff_id ? `<button type="button" class="btn sm scsug" data-i="${i}" data-v="${a.suggested}" style="margin-top:4px">Use the suggestion ★</button>` : ''}</label>`).join('')}</div></div></div>` : ''}
      <label class="f">Name of the schedule<input class="input" id="scname" maxlength="120" value="${esc(ev.name)}"></label>
      <div class="row" style="justify-content:flex-end"><button class="btn primary" id="scgo" ${ev.ready ? '' : 'disabled'}>Load</button></div></div>`;
    for (const sel of $$('.scpl', box)) sel.onchange = () => { if (sel.value === '') delete choices[sel.dataset.k]; else choices[sel.dataset.k] = Number(sel.value); if ($$('.scpl', box).every((x) => x.value !== '')) preview(); };
    const pickAgents = () => { agents = {}; $$('.scag', box).forEach((sel) => { if (sel.value) agents[ev.agents[Number(sel.dataset.i)].name] = Number(sel.value); }); };
    for (const sel of $$('.scag', box)) sel.onchange = () => { pickAgents(); if ($$('.scag', box).every((x) => x.value !== '')) preview(); };
    for (const b of $$('.scsug', box)) b.onclick = () => { const sel = $(`.scag[data-i="${b.dataset.i}"]`, box); sel.value = b.dataset.v; sel.onchange(); b.remove(); };
    $('#scgo', box).onclick = (e) => busy(e.target, async () => {
      if (!(await modal({ title: 'Load this schedule?', body: '<span>The schedule will be saved exactly as it is in the file.</span>', ok: 'Load' }))) return;
      const r = await api('POST', '/api/schedules/import', { plan_text: plan, file_name: file, choices, agents, name: $('#scname', box).value, confirm: true }); toast('Loaded'); location.hash = '#/staff/schedules/' + r.id;
    });
  };
  $('#scf', main).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    box.innerHTML = '<div class="muted">Loading…</div>'; choices = {}; agents = {}; file = f.name;
    try { plan = await f.text(); JSON.parse(plan); } catch { box.innerHTML = '<div class="note bad">This file could not be read. It must be a .json schedule file.</div>'; return; }
    preview();
  };
}

// ───────────────────────── one schedule ─────────────────────────
function scIndex(d) {
  const by = new Map();
  for (const s of d.shifts) { const k = `${s.job}|${s.staff_id}|${s.day}`; if (!by.has(k)) by.set(k, []); by.get(k).push(s); }
  return by;
}

// Change one person's day. Resolves with { shifts, reason } or null.
function scEditDay(d, p, day, cur) {
  return new Promise((resolve) => {
    const kinds = d.kinds[p.job], withPlace = p.job !== 'AGENT', usual = d.usual[p.job] || {};
    const inPlan = new Set(d.places.map((x) => x.ref)), places = [...d.places.map((x) => ({ ref: x.ref, label: x.label })), ...d.options.places.filter((x) => x.active && !inPlan.has(x.ref))];
    const block = (i, s) => `<fieldset class="sc-fs" data-i="${i}"><legend>${i ? 'Second shift' : 'Shift'}</legend><div class="form-grid">
      <label class="f">${i ? 'Second shift' : 'This day'}<select class="input" name="kind${i}"><option value="">${i ? 'No second shift' : 'Day off'}</option>${kinds.map((k) => opt(k, SC_KIND[k], s?.kind)).join('')}</select></label>
      ${withPlace ? `<label class="f sc-x sc-pl">Branch<select class="input" name="place${i}"><option value="">Choose…</option>${places.map((x) => opt(x.ref, x.label, s?.place)).join('')}</select></label>` : ''}
      <label class="f sc-x">From<input class="input" type="time" name="from${i}" value="${esc(s?.from ?? '')}"></label><label class="f sc-x">To<input class="input" type="time" name="to${i}" value="${esc(s?.to ?? '')}"></label>
      <label class="f full sc-x">Note<input class="input" name="note${i}" maxlength="300" value="${esc(s?.note ?? '')}"></label></div></fieldset>`;
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<form class="modal wide" role="dialog" aria-modal="true"><h3><span data-noi18n>${esc(p.staff_no)} ${esc(p.name)}</span> — <span>${SC_DOW[scDow(day)]}</span> <span data-noi18n>${fmtDate(day)}</span></h3><div class="mb">
      <div class="muted" style="margin-bottom:10px"><span>Now:</span> ${scSaid(cur)}</div>${block(0, cur[0])}${block(1, cur[1])}
      <label class="f" style="margin-top:10px">Why (optional — kept in the change log)<input class="input" name="reason" maxlength="300"></label></div>
      <div class="mf"><button type="button" class="btn" data-x>Cancel</button><button class="btn primary">Save</button></div></form>`;
    const form = $('form', bg), el = (n) => form.elements[n];
    const show = () => {
      [0, 1].forEach((i) => {
        const fs = $(`.sc-fs[data-i="${i}"]`, bg), k = el(`kind${i}`).value;
        fs.hidden = i === 1 && !el('kind0').value;
        for (const x of $$('.sc-x', fs)) x.hidden = !k || (k === 'SB' && x.classList.contains('sc-pl'));
      });
    };
    [0, 1].forEach((i) => { el(`kind${i}`).onchange = () => { const u = usual[el(`kind${i}`).value]; el(`from${i}`).value = u ? u[0] : ''; el(`to${i}`).value = u ? u[1] : ''; show(); }; });
    show();
    const close = (v) => { bg.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') close(null); };
    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.hasAttribute('data-x')) close(null); });
    form.onsubmit = (e) => {
      e.preventDefault();
      const shifts = [];
      for (const i of [0, 1]) { const k = el(`kind${i}`).value; if (!k || (i === 1 && !el('kind0').value)) continue; shifts.push({ kind: k, place: withPlace && k !== 'SB' ? el(`place${i}`).value : null, from: el(`from${i}`).value, to: el(`to${i}`).value, note: el(`note${i}`).value }); }
      if (shifts.some((s) => withPlace && s.kind !== 'SB' && !s.place)) { toast('Choose the branch', true); return; }
      close({ shifts, reason: el('reason').value });
    };
    document.addEventListener('keydown', onKey);
    document.body.appendChild(bg);
    el('kind0').focus();
  });
}

async function ScheduleView(main, { id }, query) {
  const d = await GET('/api/schedules/' + id), s = d.schedule, L = d.look, live = s.status === 'ACTIVE';
  const view = ['people', 'places', 'person', 'look', 'log'].includes(query.view) && (query.view !== 'places' || s.kind === 'BRANCH') ? query.view : 'people';
  let job = d.jobs.includes(query.job) ? query.job : d.jobs[0];
  if (query.person && !d.people.some((p) => p.job === job && String(p.staff_id) === String(query.person))) job = d.people.find((p) => String(p.staff_id) === String(query.person))?.job || job;
  const weeks = scWeeks(d.days), today = state.me.today, nowWeek = weeks.findIndex((w) => w.includes(today));
  const week = query.week === 'all' ? 'all' : /^\d+$/.test(query.week || '') && weeks[Number(query.week)] ? Number(query.week) : nowWeek >= 0 ? nowWeek : 0;
  const days = week === 'all' ? d.days : weeks[week];
  const q = { view, job, week }, by = scIndex(d);
  const people = d.people.filter((p) => p.job === job), find = (j, sid) => d.people.find((p) => p.job === j && p.staff_id === Number(sid));
  const tab = (v, l) => `<a href="#/staff/schedules/${s.id}?${qs({ ...q, view: v })}" class="${view === v ? 'on' : ''}">${l}</a>`;
  const jobSeg = d.jobs.length > 1 && ['people', 'person'].includes(view) ? `<div class="seg">${d.jobs.map((j) => `<a href="#/staff/schedules/${s.id}?${qs({ ...q, job: j, person: '' })}" class="${job === j ? 'on' : ''}">${SC_JOB[j]}</a>`).join('')}</div>` : '';
  const weekSel = ['people', 'places'].includes(view) ? `<label class="row" style="gap:6px"><span>Week</span><select class="input" id="scweek" style="width:auto">${weeks.map((w, i) => `<option value="${i}" ${week === i ? 'selected' : ''} data-noi18n>${scDM(w[0])} – ${scDM(w[w.length - 1])}</option>`).join('')}<option value="all" ${week === 'all' ? 'selected' : ''}>All days</option></select></label>` : '';
  const th = (day) => `<th class="sc-d${day === today ? ' sc-today' : ''}"><span>${SC_DOW3[scDow(day)]}</span><br><span data-noi18n>${scDM(day)}</span></th>`;
  const tile = (n, label, bad) => `<a class="card tile${bad && n ? ' hot' : ''}" href="#/staff/schedules/${s.id}?${qs({ ...q, view: 'look' })}"><div class="v" data-noi18n>${n}</div><div class="l">${label}</div></a>`;
  let body = '';

  if (view === 'people') {
    body = `<div class="card">${people.length ? `<div class="tbl-wrap sc-wrap"><table class="sc"><thead><tr><th class="sc-who">Person</th>${days.map(th).join('')}</tr></thead><tbody>
      ${people.map((p) => `<tr><th class="sc-who"><a href="#/staff/schedules/${s.id}?${qs({ ...q, view: 'person', person: p.staff_id })}">${scWho(p)}</a>${p.status === 'LEFT' ? ' <span class="badge b-DRAFT">Left</span>' : ''}${p.label ? `<div class="muted sc-lb" data-noi18n>${esc(p.label)}</div>` : ''}</th>
        ${days.map((day) => { const l = by.get(`${job}|${p.staff_id}|${day}`); return `<td class="sc-c${live ? ' can' : ''}${day === today ? ' sc-today' : ''}" data-s="${p.staff_id}" data-d="${day}">${l ? l.map((x) => scChip(x)).join('') : '<span class="sc-none">Off</span>'}</td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">Nobody is on this schedule yet.</div>'}</div>
      ${live ? '<div class="muted no-print">Press a day to change it. <button class="btn sm" id="scadd" style="margin-inline-start:8px">Add a person</button></div>' : ''}`;
  } else if (view === 'places') {
    const at = new Map();
    for (const x of d.shifts) if (x.place) { const k = `${x.place}|${x.day}`; if (!at.has(k)) at.set(k, []); at.get(k).push(x); }
    const known = new Set(d.places.map((p) => p.ref)), rows = [...d.places, ...[...new Map(d.shifts.filter((x) => x.place && !known.has(x.place)).map((x) => [x.place, { ref: x.place, label: x.place_label, two_shifts: null, support_rank: null }])).values()]];
    const gap = new Set(L.gaps.map((g) => `${g.place}|${g.day}|${g.shift}`)), open = new Set(L.support_open.map((g) => `${g.place}|${g.day}`));
    const order = { D: 1, DN: 2, N: 3, SP: 5 };
    body = `<div class="card"><div class="tbl-wrap sc-wrap"><table class="sc"><thead><tr><th class="sc-who">Branch</th>${days.map(th).join('')}</tr></thead><tbody>
      ${rows.map((pl) => `<tr><th class="sc-who"><span data-noi18n>${esc(pl.label)}</span>${pl.two_shifts === false ? '<div class="muted sc-lb">Evening only</div>' : pl.two_shifts ? '<div class="muted sc-lb">Day and evening</div>' : ''}${pl.support_rank ? `<div class="muted sc-lb"><span>Support priority</span> <span data-noi18n>${pl.support_rank}</span></div>` : ''}</th>
        ${days.map((day) => { const l = (at.get(`${pl.ref}|${day}`) || []).slice().sort((a, b) => (a.job === 'SUPPORT' ? 4 : order[a.kind] || 9) - (b.job === 'SUPPORT' ? 4 : order[b.kind] || 9));
          return `<td class="sc-c${day === today ? ' sc-today' : ''}">${l.map((x) => { const p = find(x.job, x.staff_id); return `<div class="sc-e${live ? ' can' : ''}" data-j="${x.job}" data-s="${x.staff_id}" data-d="${day}">${x.job === 'SUPPORT' ? `<div class="sc-k sc-S"${x.note ? ` title="${esc(x.note)}"` : ''}><b>Support</b> ${scFirst(p)}</div>` : scChip(x, scFirst(p))}</div>`; }).join('')}
            ${gap.has(`${pl.ref}|${day}|D`) ? '<div class="sc-miss">No day cashier</div>' : ''}${gap.has(`${pl.ref}|${day}|N`) ? '<div class="sc-miss">No evening cashier</div>' : ''}${open.has(`${pl.ref}|${day}`) ? '<div class="sc-miss soft">No support</div>' : ''}</td>`; }).join('')}</tr>`).join('')}
      </tbody></table></div></div>${live ? '<div class="muted no-print">Press a name to change that person\'s day.</div>' : ''}`;
  } else if (view === 'person') {
    const p = find(job, query.person) || people[0];
    if (!p) body = '<div class="card"><div class="empty">Nobody is on this schedule yet.</div></div>';
    else {
      const worked = d.days.filter((day) => by.has(`${job}|${p.staff_id}|${day}`)).length;
      body = `<div class="card card-b no-print"><div class="row" style="gap:10px;flex-wrap:wrap"><select class="input" id="scperson" style="width:auto;max-width:100%">${people.map((x) => `<option value="${x.staff_id}" ${x.staff_id === p.staff_id ? 'selected' : ''} data-noi18n>${esc(x.staff_no)} — ${esc(x.name)}</option>`).join('')}</select>
          <a class="btn" href="#/staff/${p.staff_id}">Open this person</a>${live && !worked ? '<button class="btn" id="scoff">Take off this schedule</button>' : ''}</div></div>
        <div class="card card-b doc"><div class="form-grid"><div><div class="k">Person</div><div class="v">${scWho(p)}${p.status === 'LEFT' ? ` <span class="badge b-DRAFT">Left</span> <span data-noi18n>${fmtDate(p.left_on)}</span>` : ''}</div></div><div><div class="k">On this schedule as</div><div class="v">${SC_JOB1[job]}</div></div>
          ${p.label ? `<div><div class="k">In the file</div><div class="v" data-noi18n>${esc(p.label)}</div></div>` : ''}${p.hours ? `<div><div class="k">Daily hours in the file</div><div class="v" data-noi18n>${p.hours}</div></div>` : ''}
          <div><div class="k">Working days</div><div class="v" data-noi18n>${worked}</div></div><div><div class="k">Days off</div><div class="v" data-noi18n>${d.days.length - worked}</div></div></div></div>
        <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Day</th><th>Shift</th><th>Branch</th><th>Time</th><th>Note</th>${live ? '<th></th>' : ''}</tr></thead><tbody>
          ${d.days.map((day) => { const l = by.get(`${job}|${p.staff_id}|${day}`) || []; return `<tr class="${day === today ? 'sc-today' : ''}"><td><span>${SC_DOW[scDow(day)]}</span> <span class="muted" data-noi18n>${fmtDate(day)}</span></td>
            <td>${l.length ? l.map((x) => `<div class="sc-k sc-${x.kind}"><b>${SC_KIND[x.kind]}</b></div>`).join('') : '<span class="sc-none">Day off</span>'}</td><td>${l.map((x) => `<div data-noi18n>${esc(x.place_label || '—')}</div>`).join('')}</td>
            <td>${l.map((x) => `<div data-noi18n>${x.from && x.to ? esc(x.from) + '–' + esc(x.to) : '—'}</div>`).join('')}</td><td>${l.map((x) => `<div data-noi18n>${esc(x.note || '')}</div>`).join('')}</td>
            ${live ? `<td><button class="btn sm sced" data-s="${p.staff_id}" data-d="${day}">Change</button></td>` : ''}</tr>`; }).join('')}</tbody></table></div></div>`;
    }
  } else if (view === 'look') {
    const group = (list) => { const m = new Map(); for (const x of list) { if (!m.has(x.label)) m.set(x.label, []); m.get(x.label).push(x.day); } return [...m.entries()]; };
    const dates = (l) => l.slice().sort().map((x) => `<span class="sc-dt" data-noi18n>${scDM(x)}</span>`).join(' ');
    const total = L.support_places * d.days.length;
    body = `<div class="stack"><div class="note">This page only points at things. It changes nothing and decides nothing.</div>
      ${s.kind === 'BRANCH' ? `<div class="card"><div class="card-h"><h2>Shifts with no cashier</h2></div>${L.gaps.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Day</th><th>Branch</th><th>Shift</th></tr></thead><tbody>${L.gaps.map((g) => `<tr><td><span>${SC_DOW[scDow(g.day)]}</span> <span data-noi18n>${fmtDate(g.day)}</span></td><td data-noi18n>${esc(g.label)}</td><td>${SC_KIND[g.shift]}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card-b"><div class="note ok">Every branch has a cashier for every shift.</div></div>'}</div>
      <div class="card"><div class="card-h"><h2>Nights with no support services</h2>${live ? '<button class="btn sm no-print" id="scsup">Branches that need support</button>' : ''}</div>
        ${L.support_places ? `<div class="card-b"><b><span data-noi18n>${total - L.support_open.length}</span> <span>of</span> <span data-noi18n>${total}</span> <span>nights are covered</span></b> <span class="muted">(<span data-noi18n>${L.support_places}</span> <span>branches should have support every night</span>)</span></div>
          ${L.support_open.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Branch</th><th class="num">Nights open</th><th>Which nights</th></tr></thead><tbody>${group(L.support_open).sort((a, b) => b[1].length - a[1].length).map(([label, l]) => `<tr><td data-noi18n>${esc(label)}</td><td class="num">${l.length}</td><td>${dates(l)}</td></tr>`).join('')}</tbody></table></div>` : ''}`
        : '<div class="card-b"><span class="muted">No branch is marked as needing support every night in this schedule.</span></div>'}</div>
      <div class="card"><div class="card-h"><h2>Nights a kitchen worker is the cashier and there is no support</h2></div>
        ${L.kitchen_nights.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Branch</th><th class="num">Nights</th><th>Which nights</th></tr></thead><tbody>${group(L.kitchen_nights).sort((a, b) => b[1].length - a[1].length).map(([label, l]) => `<tr><td data-noi18n>${esc(label)}</td><td class="num">${l.length}</td><td>${dates(l)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card-b"><span class="muted">None.</span></div>'}
        ${L.roles_unknown ? `<div class="card-b"><div class="note warn"><span data-noi18n>${L.roles_unknown}</span> <span>people on the cashier schedule have no jobs recorded in their facts, so the system cannot tell whether they are kitchen workers.</span></div></div>` : ''}</div>` : ''}
      <div class="card"><div class="card-h"><h2>Shifts for people who have left</h2></div>${L.left.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Number</th><th>Day</th></tr></thead><tbody>${L.left.map((x) => `<tr><td><a href="#/staff/schedules/${s.id}?${qs({ view: 'person', job: x.job, person: x.staff_id })}" data-noi18n>${esc(x.staff_no)}</a></td><td data-noi18n>${fmtDate(x.day)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card-b"><span class="muted">None.</span></div>'}</div></div>`;
  } else {
    const c = await GET(`/api/schedules/${id}/changes`);
    body = `<div class="card"><div class="card-b"><span>Loaded from</span> <span data-noi18n>${esc(s.source_file || '')}</span> <span>on</span> ${fmtTime(s.created_at)}${s.created_by_name ? ` <span>by</span> <span data-noi18n>${esc(s.created_by_name)}</span>` : ''}${s.source_updated ? ` · <span>The file says it was last changed</span> <span data-noi18n>${esc(s.source_updated)}</span>` : ''}</div>
      ${c.changes.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th class="num">Version</th><th>When</th><th>By</th><th>What changed</th><th class="num">Days changed</th>${live ? '<th></th>' : ''}</tr></thead><tbody>
      ${c.changes.map((x) => { const de = x.details; return `<tr><td class="num">${x.version}</td><td>${x.from_file ? `<span data-noi18n>${esc(x.when_text || '')}</span>` : fmtTime(x.changed_at)}</td><td>${x.from_file ? '<span class="badge b-DRAFT">From the file</span>' : `<span data-noi18n>${esc(x.by_name || '')}</span>`}</td>
        <td>${de && de.day ? `<span class="code" data-noi18n>${esc(de.staff_no)}</span> · <span>${SC_JOB1[de.job] || ''}</span> · <span data-noi18n>${fmtDate(de.day)}</span><div>${scSaid(de.before)} <span data-noi18n>→</span> ${scSaid(de.after)}</div>${de.reason ? `<div class="muted" data-noi18n>${esc(de.reason)}</div>` : ''}` : `<span data-noi18n>${esc(x.text)}</span>`}</td>
        <td class="num">${x.cells ?? ''}</td>${live ? `<td>${de && de.day ? `<button class="btn sm scback" data-c="${x.id}">Put back</button>` : ''}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">No changes yet.</div>'}</div>`;
    main._scChanges = c.changes;
  }

  main.innerHTML = head(`<span data-noi18n>${esc(s.name)}</span>`, `${SC_FOR[s.kind]} · <span data-noi18n>${fmtDate(s.start_date)} – ${fmtDate(s.end_date)}</span> · <span>Version</span> <span data-noi18n>${s.version}</span> · ${live ? '<span class="badge b-RECEIVED">In use</span>' : '<span class="badge b-DRAFT">Put away</span>'}`,
    `<a class="btn" href="#/staff/schedules">All schedules</a><a class="btn" href="#/staff/schedules/${s.id}/print">Print</a>${live ? '<button class="btn" id="scset">Name</button><button class="btn" id="scarch">Put away</button>' : '<button class="btn" id="scunarch">Bring back into use</button>'}`) + stNav('#/staff/schedules') + `<div class="stack">
    ${live ? '' : '<div class="note warn">This schedule was put away. It is kept as it was and can no longer be changed.</div>'}
    ${s.kind === 'BRANCH' ? `<div class="tiles no-print">${tile(L.gaps.length, 'Shifts with no cashier', true)}${tile(L.support_places ? `${L.support_open.length} / ${L.support_places * d.days.length}` : '—', 'Support nights open', false)}${tile(L.kitchen_nights.length, 'Kitchen worker nights with no support', true)}${tile(L.left.length, 'Shifts for people who left', true)}</div>` : L.left.length ? `<div class="tiles no-print">${tile(L.left.length, 'Shifts for people who left', true)}</div>` : ''}
    <div class="row no-print" style="gap:12px;flex-wrap:wrap"><div class="seg" style="flex-wrap:wrap">${tab('people', 'By person')}${s.kind === 'BRANCH' ? tab('places', 'By branch') : ''}${tab('person', 'One person')}${tab('look', 'To look at')}${tab('log', 'Change log')}</div>${jobSeg}${weekSel}</div>
    ${body}</div>`;

  const save = async (p, day, payload) => {
    const r = await api('PUT', `/api/schedules/${s.id}/day`, { job: p.job, staff_id: p.staff_id, day, ...payload });
    if (!r.changed) { toast('Nothing changed'); return; }
    toast('Saved'); for (const w of r.warnings) toast(w, true);
    router();
  };
  const edit = async (j, sid, day) => {
    if (!live) return;
    const p = find(j, sid); if (!p) return;
    const v = await scEditDay(d, p, day, (by.get(`${j}|${p.staff_id}|${day}`) || []).slice().sort((a, b) => a.seq - b.seq));
    if (!v) return;
    try { await save(p, day, v); } catch (e) { toast(e.message, true); }
  };
  main.onclick = (e) => {
    const cell = e.target.closest('.sc-c.can'), chip = e.target.closest('.sc-e.can'), btn = e.target.closest('.sced'), back = e.target.closest('.scback');
    if (e.target.closest('a')) return;
    if (chip) edit(chip.dataset.j, chip.dataset.s, chip.dataset.d);
    else if (cell) edit(job, cell.dataset.s, cell.dataset.d);
    else if (btn) edit(job, btn.dataset.s, btn.dataset.d);
    else if (back) {
      const x = (main._scChanges || []).find((c) => String(c.id) === back.dataset.c), de = x && x.details, p = de && find(de.job, de.staff_id);
      if (!p) return;
      modal({ title: 'Put this day back?', body: `<div><span class="code" data-noi18n>${esc(de.staff_no)}</span> · <span data-noi18n>${fmtDate(de.day)}</span></div><div style="margin-top:8px"><span>It will be set to:</span> ${scSaid(de.before)}</div><div class="muted" style="margin-top:8px">This is saved as a new change, so the log keeps both.</div>`, ok: 'Put back' })
        .then((ok) => ok && save(p, de.day, { shifts: de.before.map((b) => ({ kind: b.kind, place: b.place, from: b.from, to: b.to, note: b.note })), reason: `Put back version ${x.version}` }).catch((er) => toast(er.message, true)));
    }
  };
  const on = (sel, fn) => { const el = $(sel, main); if (el) el.onclick = fn; };
  const wk = $('#scweek', main); if (wk) wk.onchange = () => scGo(s.id, { ...q, week: wk.value });
  const ps = $('#scperson', main); if (ps) ps.onchange = () => scGo(s.id, { ...q, person: ps.value });
  on('#scadd', async () => {
    const free = d.options.staff.filter((x) => !d.people.some((p) => p.job === job && p.staff_id === x.id));
    const v = await formModal({ title: 'Add a person to this schedule', ok: 'Add', note: `<div class="muted" style="margin-bottom:10px"><span>They are added to:</span> <b>${SC_JOB[job]}</b>. <span>They start with every day off; press a day to give them a shift.</span></div>`, fields: [{ name: 'staff_id', label: 'Person', required: true, full: true, options: [['', 'Choose…'], ...free.map((x) => [x.id, `${x.staff_no} — ${x.name}`])] }] });
    if (!v) return;
    try { await api('POST', `/api/schedules/${s.id}/people`, { job, staff_id: v.staff_id }); toast('Added'); scGo(s.id, { ...q, view: 'person', person: v.staff_id }); } catch (e) { toast(e.message, true); }
  });
  on('#scoff', async () => {
    const p = find(job, query.person) || people[0];
    if (!(await modal({ title: 'Take this person off the schedule?', body: '<span>They have no shifts in it. Their own record is not touched.</span>', ok: 'Take off' }))) return;
    try { await api('POST', `/api/schedules/${s.id}/people/remove`, { job, staff_id: p.staff_id }); toast('Saved'); scGo(s.id, { ...q, view: 'people', person: '' }); } catch (e) { toast(e.message, true); }
  });
  on('#scset', async () => {
    const v = await formModal({ title: 'Name of the schedule', fields: [{ name: 'name', label: 'Name', value: s.name, required: true, full: true, attrs: 'maxlength="120"' }] });
    if (!v) return;
    try { await api('PUT', `/api/schedules/${s.id}`, { name: v.name }); toast('Saved'); router(); } catch (e) { toast(e.message, true); }
  });
  on('#scsup', async () => {
    const rank = new Map(d.places.filter((p) => p.support_rank).map((p) => [p.ref, p.support_rank])), inPlan = new Set(d.places.map((p) => p.ref));
    const list = [...d.places.filter((p) => p.branch), ...d.options.places.filter((p) => p.active && !inPlan.has(p.ref))];
    const v = await formModal({ title: 'Branches that need support every night', note: '<div class="muted" style="margin-bottom:10px">Give each branch that should have support services every night a number: 1 is the most important. Leave the others empty.</div>',
      fields: list.map((p, i) => ({ name: 'r' + i, label: p.label, type: 'number', value: rank.get(p.ref) ?? '', attrs: 'min="1" max="99" step="1"' })) });
    if (!v) return;
    const support = list.map((p, i) => [p.ref, Number(v['r' + i])]).filter(([, n]) => Number.isInteger(n) && n > 0).sort((a, b) => a[1] - b[1]).map(([r]) => r);
    try { await api('PUT', `/api/schedules/${s.id}`, { support }); toast('Saved'); router(); } catch (e) { toast(e.message, true); }
  });
  on('#scarch', async () => {
    const v = await formModal({ title: 'Put this schedule away?', ok: 'Put away', note: '<div class="muted" style="margin-bottom:10px">It is kept exactly as it is, with its change log, and can no longer be changed. Nothing is deleted. You can bring it back later.</div>', fields: [{ name: 'reason', label: 'Reason (optional)', full: true }] });
    if (!v) return;
    try { await api('POST', `/api/schedules/${s.id}/archive`, { archived: true, reason: v.reason }); toast('Saved'); router(); } catch (e) { toast(e.message, true); }
  });
  on('#scunarch', async () => {
    if (!(await modal({ title: 'Bring this schedule back into use?', body: '<span>It can then be changed again.</span>', ok: 'Bring back' }))) return;
    try { await api('POST', `/api/schedules/${s.id}/archive`, { archived: false }); toast('Saved'); router(); } catch (e) { toast(e.message, true); }
  });
}

// ───────────────────────── printing ─────────────────────────
async function SchedulePrint(main, { id }, query) {
  const d = await GET('/api/schedules/' + id), s = d.schedule, by = scIndex(d), weeks = scWeeks(d.days);
  const layouts = s.kind === 'BRANCH' ? [['person', 'One page for each person'], ['place', 'One page for each branch'], ['team', 'Everyone, week by week']] : [['person', 'One page for each person'], ['team', 'Everyone, week by week']];
  const o = { layout: layouts.some(([v]) => v === query.layout) ? query.layout : 'person', job: d.jobs.includes(query.job) ? query.job : 'all', lang: query.lang === 'ar' || query.lang === 'en' ? query.lang : LANG, times: query.times !== '0', notes: query.notes !== '0' };
  const hidden = new Set(d.people.filter((p) => p.hide_off).map((p) => p.staff_id));
  const draw = () => {
    const ar = o.lang === 'ar', P = (x) => (ar ? (look(x) ?? x) : x), E = esc;
    const jobs = o.job === 'all' ? d.jobs : [o.job], hideNos = d.people.filter((p) => hidden.has(p.staff_id)).map((p) => p.staff_no);
    const nameOf = (p) => (!ar && p.name_en ? p.name_en : p.name);
    const note = (x) => (o.notes && x.note && !hideNos.some((n) => x.note.includes(n)) ? `<div class="sp-n">${E(x.note)}</div>` : '');
    const time = (x) => (o.times && x.from && x.to ? `<div class="sp-t">${E(x.from)}–${E(x.to)}</div>` : '');
    const top = (title, sub) => `<div class="sp-h"><div><div class="sp-co">SpicyMeal</div><div class="sp-s">${E(s.name)} · ${fmtDate(s.start_date)} – ${fmtDate(s.end_date)} · ${E(P('Version'))} ${s.version}</div></div><div class="sp-ti"><div class="sp-nm">${title}</div>${sub ? `<div class="sp-s">${sub}</div>` : ''}</div></div>`;
    const dayHead = (w) => `<tr>${w.map((day) => `<th>${E(P(SC_DOW[scDow(day)]))}<br>${scDM(day)}</th>`).join('')}</tr>`;
    let html = '';
    if (o.layout === 'person') {
      for (const j of jobs) for (const p of d.people.filter((x) => x.job === j)) {
        const hide = hidden.has(p.staff_id), worked = d.days.filter((day) => by.has(`${j}|${p.staff_id}|${day}`)).length;
        html += `<section class="sp-page">${top(`${E(nameOf(p))} <span class="sp-no">${E(p.staff_no)}</span>`, E(P(SC_JOB1[j])))}
          ${weeks.map((w) => `<table class="sp-cal"><thead>${dayHead(w)}</thead><tbody><tr>${w.map((day) => { const l = by.get(`${j}|${p.staff_id}|${day}`); return `<td>${l ? l.map((x) => `<div class="sp-k sp-${x.kind}"><b>${E(P(SC_KIND[x.kind]))}</b>${x.place_label ? `<div>${E(x.place_label)}</div>` : ''}${time(x)}${note(x)}</div>`).join('') : hide ? '' : `<div class="sp-off">${E(P('Day off'))}</div>`}</td>`; }).join('')}</tr></tbody></table>`).join('')}
          <div class="sp-f">${E(P('Working days'))}: ${worked}${hide ? '' : ` · ${E(P('Days off'))}: ${d.days.length - worked}`}</div></section>`;
      }
    } else if (o.layout === 'place') {
      const at = new Map();
      for (const x of d.shifts) if (x.place) { const k = `${x.place}|${x.day}`; if (!at.has(k)) at.set(k, []); at.get(k).push(x); }
      const who = (x) => { const p = d.people.find((y) => y.job === x.job && y.staff_id === x.staff_id); return `<div class="sp-w">${E(nameOf(p))} <span class="sp-no">${E(p.staff_no)}</span>${time(x)}</div>`; };
      for (const pl of d.places) {
        const rows = [['D', 'Day cashier', (x) => x.job === 'CASHIER' && (x.kind === 'D' || x.kind === 'DN')], ['N', 'Evening cashier', (x) => x.job === 'CASHIER' && (x.kind === 'N' || x.kind === 'DN')], ['S', 'Support services', (x) => x.job === 'SUPPORT' || x.kind === 'SP']]
          .filter(([k, , f]) => (k === 'D' ? pl.two_shifts !== false || d.shifts.some((x) => x.place === pl.ref && f(x)) : k === 'S' ? pl.support_rank || d.shifts.some((x) => x.place === pl.ref && f(x)) : true));
        html += `<section class="sp-page">${top(E(pl.label), pl.two_shifts === false ? E(P('Evening only')) : pl.two_shifts ? E(P('Day and evening')) : '')}
          ${weeks.map((w) => `<table class="sp-cal sp-br"><thead><tr><th></th>${w.map((day) => `<th>${E(P(SC_DOW[scDow(day)]))}<br>${scDM(day)}</th>`).join('')}</tr></thead><tbody>
            ${rows.map(([k, label, f]) => `<tr><th class="sp-k sp-${k}">${E(P(label))}</th>${w.map((day) => `<td>${(at.get(`${pl.ref}|${day}`) || []).filter(f).map(who).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table>`).join('')}</section>`;
      }
    } else {
      for (const j of jobs) {
        const people = d.people.filter((x) => x.job === j);
        html += weeks.map((w, i) => `<section class="sp-page">${top(E(P(SC_JOB[j])), `${scDM(w[0])} – ${scDM(w[w.length - 1])}`)}
          <table class="sp-cal sp-br"><thead><tr><th></th>${w.map((day) => `<th>${E(P(SC_DOW[scDow(day)]))}<br>${scDM(day)}</th>`).join('')}</tr></thead><tbody>
          ${people.map((p) => `<tr><th>${E(nameOf(p))}<div class="sp-no">${E(p.staff_no)}</div></th>${w.map((day) => { const l = by.get(`${j}|${p.staff_id}|${day}`); return `<td>${l ? l.map((x) => `<div class="sp-k sp-${x.kind}"><b>${E(P(SC_KIND[x.kind]))}</b>${x.place_label ? ` ${E(x.place_label)}` : ''}${time(x)}</div>`).join('') : hidden.has(p.staff_id) ? '' : `<span class="sp-off">${E(P('Off'))}</span>`}</td>`; }).join('')}</tr>`).join('')}</tbody></table></section>`).join('');
      }
    }
    $('#scsheet', main).innerHTML = `<div class="sc-sheet" data-noi18n dir="${ar ? 'rtl' : 'ltr'}" lang="${o.lang}">${html || `<div class="empty">${E(P('Nothing to print.'))}</div>`}</div>`;
  };
  const cashiers = d.people.filter((p, i, a) => a.findIndex((x) => x.staff_id === p.staff_id) === i);
  main.innerHTML = `<style>@media print { @page { size: A4 landscape; margin: 9mm; } }</style>` + head('Print the schedule', `<span data-noi18n>${esc(s.name)}</span> · <span>Version</span> <span data-noi18n>${s.version}</span>`, `<a class="btn" href="#/staff/schedules/${s.id}">Back</a><button class="btn primary" id="scprint">Print</button>`) + `<div class="stack">
    <div class="card card-b no-print"><div class="form-grid">
      <label class="f">Layout<select class="input" id="pl">${layouts.map(([v, l]) => opt(v, l, o.layout)).join('')}</select></label>
      ${d.jobs.length > 1 ? `<label class="f">Who<select class="input" id="pj">${opt('all', 'Everyone', o.job)}${d.jobs.map((j) => opt(j, SC_JOB[j], o.job)).join('')}</select></label>` : ''}
      <label class="f">Language of the sheet<select class="input" id="pg"><option value="en" ${o.lang === 'en' ? 'selected' : ''} data-noi18n>English</option><option value="ar" ${o.lang === 'ar' ? 'selected' : ''} data-noi18n>العربية</option></select></label>
      <div class="f"><label class="chk"><input type="checkbox" id="pt" ${o.times ? 'checked' : ''}> <span>Show the times</span></label><label class="chk"><input type="checkbox" id="pn" ${o.notes ? 'checked' : ''}> <span>Show the notes</span></label></div></div>
      ${s.status === 'ACTIVE' && cashiers.length ? `<details style="margin-top:12px"><summary><span>Do not show the days off of these people</span> (<span data-noi18n id="phn">${hidden.size}</span>)</summary><div class="muted" style="margin:8px 0">Their days off are left blank on the sheet and are not counted on it. Notes that mention them are left out of everyone's sheet. The schedule itself is not changed.</div>
        <div class="row" style="flex-wrap:wrap;gap:6px">${cashiers.map((p) => `<label class="chk" style="border:1px solid var(--line);border-radius:8px;padding:6px 10px"><input type="checkbox" class="ph" value="${p.staff_id}" ${hidden.has(p.staff_id) ? 'checked' : ''}> <span data-noi18n>${esc(p.staff_no)} ${esc(String(p.name).split(/\s+/)[0])}</span></label>`).join('')}</div></details>` : ''}
      <div class="muted" style="margin-top:10px">Names and notes are printed as they are recorded. In your printer window choose "Landscape" if it is not already chosen.</div></div>
    <div id="scsheet"></div></div>`;
  draw();
  const bind = (sel, fn) => { const el = $(sel, main); if (el) el.onchange = () => { fn(el); draw(); }; };
  bind('#pl', (el) => { o.layout = el.value; }); bind('#pj', (el) => { o.job = el.value; }); bind('#pg', (el) => { o.lang = el.value; }); bind('#pt', (el) => { o.times = el.checked; }); bind('#pn', (el) => { o.notes = el.checked; });
  for (const c of $$('.ph', main)) c.onchange = async () => {
    if (c.checked) hidden.add(Number(c.value)); else hidden.delete(Number(c.value));
    try { await api('PUT', `/api/schedules/${s.id}`, { hide_off: [...hidden] }); for (const p of d.people) p.hide_off = hidden.has(p.staff_id); $('#phn', main).textContent = hidden.size; draw(); } catch (e) { toast(e.message, true); }
  };
  $('#scprint', main).onclick = () => window.print();
}
