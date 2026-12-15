'use strict';
/* SpicyMeal ERP — light and depth that answer the pointer, the opening sequence, and the answer a
   button gives when its work is done.

   No library and no WebGL: the look is CSS (3D transforms, gradients, shadows). This file only tells
   the CSS where the pointer is, through a few custom properties on the thing under it:
     --mx / --my   where the pointer is on a tile, as a percentage: the pool of light and the lit edge
     --rx / --ry   how far a tile leans toward the pointer
     --px / --py   where the pointer is over the launcher's stage (-1 … 1): the plate and the light shift
   One pointer listener for the whole page, at most one write per frame, and only transform and opacity
   change as a result. With "less motion" set, on a touch screen, or with no hover, none of this runs.
   A light device (few cores or little memory) is marked .fx-lite so the styles drop the live blur. */
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
  if (cores <= 2 || mem <= 2 || (!mouse.matches && (cores <= 4 || mem <= 3))) root.classList.add('fx-lite');

  // ───────── the pointer's light and the lean of a tile ─────────
  const LEAN = { card: 8, tile: 3.5 }; // the most a launcher tile and a number tile lean, in degrees
  let frame = 0, ev = null, lit = null, stage = null;
  const rest = (el) => { el.classList.remove('fx-live'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); el.fxBox = null; };
  const calmStage = () => { if (stage) { stage.style.removeProperty('--px'); stage.style.removeProperty('--py'); stage.fxBox = null; stage = null; } };
  const letGo = () => { if (lit) { rest(lit); lit = null; } calmStage(); ev = null; };
  const paint = () => {
    frame = 0;
    const e = ev;
    if (!e || !e.target?.closest) return;
    const el = e.target.closest('.app-card, .tile');
    if (el !== lit) { if (lit) rest(lit); lit = el; }
    if (el) {
      const b = el.fxBox || (el.fxBox = el.getBoundingClientRect()); // measured once, before it leans
      const x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
      const max = el.classList.contains('app-card') ? LEAN.card : LEAN.tile;
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      el.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
      el.classList.add('fx-live');
    }
    const st = e.target.closest('.lx-hero');
    if (st !== stage) calmStage();
    if (st) {
      stage = st;
      const b = st.fxBox || (st.fxBox = st.getBoundingClientRect());
      st.style.setProperty('--px', (((e.clientX - b.left) / b.width - 0.5) * 2).toFixed(3));
      st.style.setProperty('--py', (((e.clientY - b.top) / b.height - 0.5) * 2).toFixed(3));
    }
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || calm.matches || !mouse.matches) return;
    ev = e;
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
  root.addEventListener('pointerleave', letGo);
  window.addEventListener('blur', letGo);
  window.addEventListener('hashchange', letGo);
  window.addEventListener('resize', letGo, { passive: true });
  document.addEventListener('scroll', () => { if (lit) lit.fxBox = null; if (stage) stage.fxBox = null; }, { passive: true, capture: true });

  // ───────── the opening: once after signing in ─────────
  const KEY = 'sm-intro';
  const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return true; } };
  /** The stage of crimson with the logo on its plate, for about a second, then the launcher. It never
      takes a click (the pointer passes through it) and it is skipped with "less motion". */
  window.fxIntro = () => {
    if (calm.matches || seen() || document.hidden) return;
    try { sessionStorage.setItem(KEY, '1'); } catch { return; }
    const el = document.createElement('div');
    el.className = 'intro';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="intro-in"><span class="login-medal"><img class="login-logo" src="/logo.png" alt=""></span><b class="intro-word">SpicyMeal ERP</b></div>';
    document.body.append(el);
    root.classList.add('intro-on');
    setTimeout(() => root.classList.remove('intro-on'), 880);
    setTimeout(() => el.remove(), 1600);
  };
  /** Signing out lets the next sign-in open with it again. */
  window.fxIntroReset = () => { try { sessionStorage.removeItem(KEY); } catch { /* no storage: no opening */ } };

  // ───────── a button answers: a ring of gold when its work is done, a short shake when it is refused ─────────
  let pressed = null, at = 0, sig = null;
  const plain = (b) => b.className.replace(/\s*\bis-[a-z]+/g, '');
  document.addEventListener('click', (e) => { const b = e.target.closest?.('.btn'); if (b) { pressed = b; at = performance.now(); sig = { id: b.id, text: b.textContent.trim(), cls: plain(b) }; } }, true);
  // A save usually draws the screen again, so the button that was pressed is gone. Its answer goes to the
  // same button on the new screen: the one with its id, or the only one with its words and its look.
  const twin = () => {
    if (sig.id) return document.getElementById(sig.id);
    const same = [...document.querySelectorAll('.btn')].filter((x) => x.textContent.trim() === sig.text && plain(x) === sig.cls);
    return same.length === 1 ? same[0] : null;
  };
  const mark = (b, cls, ms) => {
    b.classList.remove('is-done', 'is-off');
    void b.offsetWidth; // start the animation again when the same button is answered twice
    b.classList.add(cls);
    setTimeout(() => b.classList.remove(cls), ms);
  };
  const answer = (cls, ms) => {
    if (!pressed || performance.now() - at > 8000 || calm.matches) return;
    let b = pressed.isConnected ? pressed : twin();
    if (b) mark(b, cls, ms);
    const t0 = performance.now();
    const follow = () => { // for a little under a second, in case the screen is drawn again
      if (performance.now() - t0 > 900) return;
      if (!b || !b.isConnected) { const n = twin(); if (n && n !== b) { pressed = b = n; mark(n, cls, ms); return; } }
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
  };
  const say = window.toast;
  if (typeof say === 'function') {
    window.toast = function (msg, err = false) {
      answer(err ? 'is-off' : 'is-done', err ? 450 : 850);
      return say.call(this, msg, err);
    };
  }
})();
