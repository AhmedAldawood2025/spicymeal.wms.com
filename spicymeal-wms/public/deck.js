'use strict';
/* SpicyMeal ERP — the control panel (#/panel): the first screen after signing in, laid out like the home
   page of a real back-office system:
     • a plain title line: who is signed in, their branch, today's Gregorian and Hijri dates, the main
       buttons of their work and Go to…;
     • "Needs your attention": the numbers of their Overview screen that are waiting on someone, as a
       list you can click (nothing waiting → it says so);
     • "Today": the other numbers of their Overview screen, in one band;
     • every screen they may open, in areas (Payments, Stock, …): each area is a box with a plain list.
   The numbers are read from the same place as the Overview screen, every time — nothing is copied or
   stored. The bar at the top of every screen, the row of related screens under it and the account
   menu are drawn by renderShell() in app.js. */

const deck = { last: null, ink: null, portal: null };
const DECK_DAY = new Set(['home', 'inbox', 'calendar', 'dashboard', 'scorecard']);
const deckCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The area a screen belongs to: the long menus have areas of their own; the rest is "Your day" or "Your work". */
function deckGroup(role, href) {
  return navGroupOf(role, href) || (DECK_DAY.has(href.slice(2)) ? 'Your day' : 'Your work');
}
/** The screens of the person signed in, in areas, each area in the order of their menu. */
function deckSections(me) {
  const order = ['Your day', ...Object.keys(NAV_GROUPS[me.role] || {}), 'Your work'];
  const map = new Map(order.map((g) => [g, []]));
  for (const n of navFor(me)) map.get(deckGroup(me.role, n[0]))?.push(n);
  for (const [g, list] of map) { // inside an area, the order written in NAV_GROUPS
    const want = NAV_GROUPS[me.role]?.[g];
    if (want) list.sort((a, b) => want.indexOf(a[0].slice(2)) - want.indexOf(b[0].slice(2)));
  }
  return [...map].filter(([, list]) => list.length);
}

async function ControlPanel(main) {
  const me = state.me, quiet = main.hidden; // a quiet refresh builds the panel out of sight: no entrance motion then
  const sections = deckSections(me);
  const now = new Date(), ar = LANG === 'ar';
  const greg = now.toLocaleDateString(ar ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const hijri = now.toLocaleDateString(ar ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-GB-u-ca-islamic-umalqura', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'long', year: 'numeric' });
  const pins = pinnedScreens();
  let n = 0;
  const link = ([h, l, ic]) => `<li><a class="area-l${h === deck.last ? ' came' : ''}" href="${h}" data-key="${esc(h.slice(2))}">${icon(ic)}<span class="area-t">${esc(l)}</span>${h === '#/inventory' ? '<span class="badge count" data-reorder hidden></span>' : ''}${h === '#/inbox' ? '<span class="badge count" data-msgs hidden></span>' : ''}<span class="area-go" aria-hidden="true">${icon('chevR')}</span></a></li>`;
  const area = (g, list, cls = '') => `<section class="area${cls}" style="--i:${Math.min(n++, 14)}"><h2 class="area-h"><span>${esc(g)}</span><small data-noi18n>${list.length}</small></h2><ul>${list.map(link).join('')}</ul></section>`;
  main.innerHTML = `<div class="deck${quiet || deckCalm() ? '' : ' deck-in'}">
      <div class="page-head deck-head">
        <div><h1>Control panel</h1>
          <div class="sub deck-who" data-noi18n><span>${esc(me.name)}</span>${me.name === roleLabel(me) ? '' : `<span>${esc(tr(roleLabel(me)))}</span>`}${me.branch_name ? `<span>${esc(me.branch_name)}</span>` : ''}<span>${esc(greg)}</span><span>${esc(hijri)}</span></div></div>
        <div class="row no-print" id="deck-acts"><button type="button" class="btn deck-go" data-quick>${icon('search')}<span>Go to…</span><kbd data-noi18n>Ctrl K</kbd></button></div>
      </div>
      <div class="deck-top" id="deck-top" hidden>
        <section class="card deck-todo" aria-labelledby="todo-h"><div class="card-h"><h2 id="todo-h">Needs your attention</h2></div><ul id="todo"></ul></section>
        <section class="deck-today" aria-labelledby="today-h"><h2 class="deck-sub" id="today-h">Today</h2><div class="pods" id="pods"></div></section>
      </div>
      <h2 class="deck-sub">All screens</h2>
      <div class="areas">${pins.length ? area('Pinned', pins, ' area-pins') : ''}${sections.map(([g, list]) => area(g, list)).join('')}</div>
    </div>`;
  deck.last = null; // the screen you came back from is marked once, not again on every refresh
  if (cm.last) applyCounts(cm.last);
  applyReorder();
  deckDescribe(main); // each screen's one-line description (from the help guides) shows when you point at it
  await deckPulse(main);
}

/** The zoom from a card into a screen is gone (v27); app.js still calls this when a screen is drawn. */
function deckPortalDone() { deck.portal = null; }

/** Pointing at a screen's name shows the first sentence of its help guide. */
async function deckDescribe(main) {
  try { await loadHelp(); } catch { return; }
  for (const c of $$('.area-l', main)) {
    const e = helpFor(c.dataset.key);
    if (e) c.title = hl(e.what).replace(/\*\*/g, '').split(/(?<=[.!?؟])\s/)[0];
  }
}

/** The live numbers and the main buttons of the person's Overview screen, drawn off-screen and
    shown here (the same numbers, the same links): the ones waiting on someone go in "Needs your
    attention", the rest in "Today". */
async function deckPulse(main) {
  const home = ROUTES[state.me.role]?.home;
  if (!home) return;
  const box = document.createElement('div');
  try { await home(box, {}, {}); } catch { return; }
  if (!main.isConnected) return;
  const tiles = $$('.tile', box).filter((t) => $('.v', t) && $('.l', t));
  const hot = tiles.filter((t) => t.classList.contains('hot')), calm = tiles.filter((t) => !t.classList.contains('hot')).slice(0, 8);
  const copy = (from, cls) => { const x = document.createElement('span'); x.className = cls; x.append(...[...from.childNodes].map((y) => y.cloneNode(true))); return x; };
  const todo = $('#todo', main), pods = $('#pods', main);
  todo.innerHTML = '';
  for (const t of hot) {
    const href = t.getAttribute('href'), li = document.createElement('li'), a = document.createElement(href ? 'a' : 'div');
    a.className = 'todo-r';
    if (href) a.href = href;
    a.append(copy($('.v', t), 'todo-v pod-v'), copy($('.l', t), 'todo-l'));
    if (href) a.insertAdjacentHTML('beforeend', `<span class="area-go" aria-hidden="true">${icon('chevR')}</span>`);
    li.append(a);
    todo.append(li);
  }
  if (!hot.length) todo.innerHTML = `<li class="todo-none">${icon('check')}<span>Nothing needs your attention right now.</span></li>`;
  pods.innerHTML = '';
  for (const t of calm) {
    const href = t.getAttribute('href'), pod = document.createElement(href ? 'a' : 'div');
    pod.className = 'pod';
    if (href) pod.href = href;
    pod.append(copy($('.v', t), 'pod-v'), copy($('.l', t), 'pod-l'));
    pods.append(pod);
  }
  $('.deck-today', main).hidden = !calm.length;
  $('#deck-top', main).hidden = !tiles.length;
  pods.style.setProperty('--n', calm.length <= 4 ? Math.max(calm.length, 1) : calm.length <= 6 ? 3 : 4); // even rows
  const acts = $('#deck-acts', main), seen = new Set();
  for (const b of $$('a.btn.primary[href^="#/"]', box)) {
    const h = b.getAttribute('href');
    if (seen.has(h) || seen.size >= 2) continue;
    seen.add(h);
    const a = document.createElement('a');
    a.className = seen.size === 1 ? 'btn primary' : 'btn';
    a.href = h;
    a.append(...[...b.childNodes].map((x) => x.cloneNode(true)));
    acts.insertBefore(a, acts.lastElementChild);
  }
}

/** The number of items to reorder, on the Inventory link and card (warehouse and factory). */
function loadReorder() {
  GET('/api/reorder-count').then((r) => { cm.reorder = r.count; applyReorder(); }).catch(() => {});
}
function applyReorder() {
  if (cm.reorder == null) return;
  $$('[data-reorder]').forEach((b) => { b.hidden = !cm.reorder; b.textContent = cm.reorder; b.title = `${cm.reorder} item(s) to reorder`; });
}

/** The row of related screens under the top bar: the open one is marked, and the marker slides
    from the screen you were on when you move inside the same area. */
function railInk(rail, sameSet) {
  const on = $('a.on', rail), ink = $('.rail-ink', rail);
  if (!on || !ink) { deck.ink = null; return; }
  const to = { x: on.offsetLeft, w: on.offsetWidth };
  const from = deck.ink;
  deck.ink = to;
  if (!sameSet || !from || deckCalm() || (from.x === to.x && from.w === to.w)) return;
  ink.style.transition = 'none';
  ink.style.transform = `translateX(${from.x}px)`; ink.style.width = `${from.w}px`;
  rail.classList.add('sliding');
  void ink.offsetWidth;
  ink.style.transition = '';
  ink.style.transform = `translateX(${to.x}px)`; ink.style.width = `${to.w}px`;
  clearTimeout(railInk.t);
  railInk.t = setTimeout(() => rail.classList.remove('sliding'), 480);
}
