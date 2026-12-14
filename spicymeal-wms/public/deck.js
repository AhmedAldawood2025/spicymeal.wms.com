'use strict';
/* SpicyMeal ERP — the control panel (#/panel): the first screen after signing in.
   Every screen the person may open is a card, in areas (Payments, Stock, …) with a colour each.
   On top: a greeting, the Riyadh clock, today's Gregorian and Hijri dates, quick actions and the
   live numbers of their Overview screen (read from the same place as that screen, every time —
   nothing is copied or stored). Opening a card zooms into that screen.
   The bar at the top of every screen, the row of related screens under it and the account menu
   are drawn by renderShell() in app.js. */

const deck = { last: null, ink: null, portal: null };
const DECK_DAY = new Set(['home', 'inbox', 'calendar', 'dashboard', 'scorecard']);
// one colour pair per area, in order: the first area is always "Your day"
const DECK_HUES = [['#e3193a', '#ff6b81'], ['#f0a500', '#ffd25e'], ['#0f9d6e', '#38d39f'], ['#2563eb', '#62a8ff'], ['#7c3aed', '#b18cff'], ['#ea580c', '#ffa24c'], ['#0891b2', '#3fd8f2']];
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

/** The time in Riyadh, as { hour, minute, second } strings. */
function riyadhClock() {
  const p = {};
  for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())) p[x.type] = x.value;
  return p;
}

async function ControlPanel(main) {
  const me = state.me, quiet = main.hidden; // a quiet refresh builds the panel out of sight: no entrance motion then
  const sections = deckSections(me);
  const hour = Number(riyadhClock().hour);
  const greet = hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening';
  const now = new Date(), ar = LANG === 'ar';
  const greg = now.toLocaleDateString(ar ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const hijri = now.toLocaleDateString(ar ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-GB-u-ca-islamic-umalqura', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'long', year: 'numeric' });
  const ticks = Array.from({ length: 60 }, (_, i) => `<line x1="100" y1="3" x2="100" y2="${i % 5 ? 8 : 12}" transform="rotate(${i * 6} 100 100)"${i % 5 ? '' : ' class="big"'}/>`).join('');
  let n = 0;
  // the background keeps its place in its slow drift when the panel refreshes itself
  main.style.setProperty('--t', `-${(performance.now() / 1000 % 600).toFixed(2)}s`);
  const card = ([h, l, ic]) => {
    const key = h.slice(2);
    return `<a class="mod${key === 'home' ? ' mod-xl' : ''}${h === deck.last ? ' came' : ''}" href="${h}" data-key="${esc(key)}" style="--i:${Math.min(n++, 22)}">
      <span class="mod-orb">${icon(ic)}</span><span class="mod-t">${esc(l)}</span><span class="mod-d" data-noi18n></span>
      <span class="mod-go" aria-hidden="true">${icon('chevR')}</span>${h === '#/inventory' ? '<span class="badge count" data-reorder hidden></span>' : ''}${h === '#/inbox' ? '<span class="badge count" data-msgs hidden></span>' : ''}</a>`;
  };
  main.innerHTML = `<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
    <div class="deck${quiet || deckCalm() ? '' : ' deck-in'}">
      <h1 class="sr-only">Control panel</h1>
      <section class="deck-hero">
        <div class="deck-hello">
          <div class="deck-eyebrow"><span class="live-dot" aria-hidden="true"></span><span>Control panel</span><span class="sep" aria-hidden="true"></span><span>${esc(roleLabel(me))}</span>${me.branch_name ? `<span class="sep" aria-hidden="true"></span><span data-noi18n>${esc(me.branch_name)}</span>` : ''}</div>
          <p class="deck-h1" data-noi18n><span>${esc(tr(greet))}${ar ? '،' : ','}</span> <b>${esc(me.name)}</b></p>
          <p class="deck-date" data-noi18n><span>${esc(greg)}</span><span class="sep" aria-hidden="true"></span><span>${esc(hijri)}</span></p>
          <div class="deck-acts" id="deck-acts"><button type="button" class="btn deck-go" data-quick>${icon('search')}<span>Go to…</span><kbd data-noi18n>Ctrl K</kbd></button></div>
        </div>
        <div class="dial" id="dial" role="img" aria-label="${esc(tr('Time in Riyadh'))}" data-noi18n>
          <svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="dial-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd25e"/><stop offset="1" stop-color="#e3193a"/></linearGradient></defs>
            <g class="dial-ticks">${ticks}</g><circle class="dial-orbit" cx="100" cy="100" r="74"/><circle class="dial-track" cx="100" cy="100" r="86"/>
            <circle class="dial-sec" cx="100" cy="100" r="86" pathLength="60" transform="rotate(-90 100 100)"/></svg>
          <div class="dial-face"><b id="dial-hm">--:--</b><span id="dial-s">--</span><small>${esc(tr('Riyadh'))}</small></div>
        </div>
      </section>
      <section class="pods" id="pods" aria-label="${esc(tr("Today's numbers"))}" hidden></section>
      ${(pinnedScreens().length ? [['Pinned', pinnedScreens()], ...sections] : sections).map(([g, list], si, all) => {
        const pin = g === 'Pinned' && all.length > sections.length;
        const [c1, c2] = pin ? ['#c98a00', '#ffcf4a'] : DECK_HUES[(si - (all.length - sections.length)) % DECK_HUES.length];
        return `<section class="deck-sec${pin ? ' deck-pins' : ''}" style="--c1:${c1};--c2:${c2}"><h2 class="deck-sec-h"><span class="deck-sec-dot" aria-hidden="true"></span><span>${esc(g)}</span><small data-noi18n>${list.length}</small></h2>
          <div class="mods">${list.map(card).join('')}</div></section>`;
      }).join('')}
    </div>`;
  deck.last = null; // the card you came back from glows once, not again on every refresh
  deckClock(main);
  deckMotion(main);
  if (cm.last) applyCounts(cm.last);
  applyReorder();
  deckDescribe(main); // the one-line descriptions come from the help guides, which load on their own
  await deckPulse(main);
}

/** The Riyadh clock: the ring fills once a minute. It stops by itself when the panel is left. */
function deckClock(main) {
  const dial = $('#dial', main), hm = $('#dial-hm', main), sec = $('#dial-s', main), arc = $('.dial-sec', main);
  let timer = 0;
  const tick = () => {
    if (!dial.isConnected) { clearInterval(timer); return; }
    const p = riyadhClock(), s = Number(p.second);
    hm.textContent = `${p.hour}:${p.minute}`;
    sec.textContent = p.second;
    arc.style.transition = s === 0 ? 'none' : '';
    arc.style.strokeDasharray = `${s} 60`;
  };
  tick();
  timer = setInterval(tick, 1000);
}

/** The cards lean toward the mouse and light up under it; opening one zooms into the screen. */
function deckMotion(main) {
  if (deckCalm()) return;
  main.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const c = e.target.closest('.mod, .pod');
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    c.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    c.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
    c.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
  });
  main.addEventListener('pointerout', (e) => {
    const c = e.target.closest('.mod, .pod');
    if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }
  });
  main.addEventListener('click', (e) => {
    const a = e.target.closest('a.mod');
    if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // the card grows over the panel first; the screen is opened under it once it covers the window
    const p = deckPortal(a), href = a.getAttribute('href');
    p.grown.then(() => { if (deck.portal === p && parseHash().path === 'panel') location.hash = href; });
  });
}

/** The zoom into a screen: the card grows to fill the window in its colours, the screen is drawn
    under it, and it fades away (router() calls deckPortalDone). Returns { grown } for the caller. */
function deckPortal(a) {
  deck.portal?.el.remove();
  const r = a.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const top = Math.round($('#hud')?.getBoundingClientRect().bottom || 0);
  const cs = getComputedStyle(a.closest('.deck-sec') || a);
  const el = document.createElement('div');
  el.className = 'portal';
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--c1', cs.getPropertyValue('--c1'));
  el.style.setProperty('--c2', cs.getPropertyValue('--c2'));
  el.innerHTML = `<div class="portal-c"><span class="portal-orb">${$('.mod-orb', a).innerHTML}</span><b></b></div>`;
  $('b', el).textContent = $('.mod-t', a).textContent;
  document.body.append(el);
  const clip = (t, rr, b, l, rad) => `inset(${t}px ${rr}px ${b}px ${l}px round ${rad}px)`;
  const grow = el.animate([
    { clipPath: clip(r.top, W - r.right, H - r.bottom, r.left, 22) },
    { clipPath: clip(top, 0, 0, 0, 0) },
  ], { duration: 420, easing: 'cubic-bezier(.75,0,.2,1)', fill: 'forwards' });
  $('.portal-c', el).animate([
    { transform: `translate(${r.left + r.width / 2 - W / 2}px, ${r.top + r.height / 2 - (top + H) / 2}px) scale(.55)`, opacity: 0.4 },
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
  ], { duration: 420, easing: 'cubic-bezier(.75,0,.2,1)', fill: 'forwards' });
  const p = { el, grown: grow.finished.catch(() => {}) };
  deck.portal = p;
  setTimeout(() => { if (deck.portal === p) deckPortalDone(); }, 4000); // never left covering the screen
  return p;
}
async function deckPortalDone() {
  const p = deck.portal;
  if (!p) return;
  deck.portal = null;
  await p.grown;
  const out = p.el.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(10px)', transform: 'scale(1.03)' }], { duration: 320, easing: 'ease-out', fill: 'forwards' });
  out.finished.catch(() => {}).then(() => p.el.remove());
}

/** One line under each card's name: the first sentence of that screen's help guide. */
async function deckDescribe(main) {
  try { await loadHelp(); } catch { return; }
  for (const c of $$('.mod', main)) {
    const e = helpFor(c.dataset.key);
    if (!e) continue;
    const first = hl(e.what).replace(/\*\*/g, '').split(/(?<=[.!?؟])\s/)[0];
    const d = $('.mod-d', c);
    d.textContent = first.length > 120 ? first.slice(0, 117).replace(/\s+\S*$/, '') + '…' : first;
    d.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  }
  main.querySelector('.deck')?.classList.add('described');
}

/** The live numbers and the main buttons of the person's Overview screen, drawn off-screen and
    shown here (the same numbers, the same links). */
async function deckPulse(main) {
  const home = ROUTES[state.me.role]?.home;
  if (!home) return;
  const box = document.createElement('div');
  try { await home(box, {}, {}); } catch { return; }
  if (!main.isConnected) return;
  const tiles = $$('.tile', box).filter((t) => $('.v', t) && $('.l', t));
  const pick = [...tiles.filter((t) => t.classList.contains('hot')), ...tiles.filter((t) => !t.classList.contains('hot'))].slice(0, 8);
  const pods = $('#pods', main);
  pods.innerHTML = '';
  pick.forEach((t, i) => {
    const href = t.getAttribute('href');
    const pod = document.createElement(href ? 'a' : 'div');
    pod.className = 'pod' + (t.classList.contains('hot') ? ' hot' : '');
    if (href) pod.href = href;
    pod.style.setProperty('--i', i);
    const v = document.createElement('span'); v.className = 'pod-v';
    const l = document.createElement('span'); l.className = 'pod-l';
    v.append(...[...$('.v', t).childNodes].map((x) => x.cloneNode(true)));
    l.append(...[...$('.l', t).childNodes].map((x) => x.cloneNode(true)));
    pod.append(v, l);
    pods.append(pod);
  });
  pods.hidden = !pick.length;
  pods.style.setProperty('--n', pick.length <= 4 ? pick.length : pick.length <= 6 ? 3 : 4); // even rows
  const acts = $('#deck-acts', main), seen = new Set();
  for (const b of $$('a.btn.primary[href^="#/"]', box)) {
    const h = b.getAttribute('href');
    if (seen.has(h) || seen.size >= 3) continue;
    seen.add(h);
    const a = document.createElement('a');
    a.className = 'btn primary';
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
