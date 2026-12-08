'use strict';
/* Light or dark colours. Until someone presses the moon / sun button, the system follows the phone or
   computer setting; the choice is kept on this device only. Printing is always light. */
const THEME_KEY = 'wms_theme';
function savedTheme() { try { return localStorage.getItem(THEME_KEY); } catch { return null; } }
const systemDark = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() { document.documentElement.dataset.theme = savedTheme() || (systemDark.matches ? 'dark' : 'light'); }
function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(THEME_KEY, next); } catch { /* private window: this visit only */ }
  document.documentElement.classList.add('theme-anim');
  document.documentElement.dataset.theme = next;
  setTimeout(() => document.documentElement.classList.remove('theme-anim'), 400);
  document.querySelectorAll('[data-theme-btn]').forEach(themeIcon);
}
function themeIcon(b) {
  const dark = document.documentElement.dataset.theme === 'dark';
  b.innerHTML = icon(dark ? 'sun' : 'moon');
  b.title = dark ? 'Light colours' : 'Dark colours';
  b.setAttribute('aria-label', b.title);
}
applyTheme();
systemDark.addEventListener?.('change', () => { if (!savedTheme()) { applyTheme(); document.querySelectorAll('[data-theme-btn]').forEach(themeIcon); } });
let themeBeforePrint = null;
addEventListener('beforeprint', () => { themeBeforePrint = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'light'; });
addEventListener('afterprint', () => { if (themeBeforePrint) document.documentElement.dataset.theme = themeBeforePrint; themeBeforePrint = null; });
document.addEventListener('click', (e) => { if (e.target.closest('[data-theme-btn]')) toggleTheme(); });

/* Shared pop-up window used by every screen.
   - It stays open while saving: if the server says no, the message shows inside the window and
     nothing typed is lost (it only closes when the save worked).
   - A click on the dimmed background or Escape closes it — but asks first when something was typed,
     and ignores the second click of a double-click that opened it.
   - The keyboard stays inside the window (Tab / Shift+Tab), and goes back to the button that opened it. */

function dialog({ title, rawTitle = false, body = '', ok = 'Save', okClass = 'primary', cancel = 'Cancel', wide = false, onOk, onOpen, extra = '' }) {
  return new Promise((resolve) => {
    const opener = document.activeElement;
    const opened = Date.now();
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<form class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true" novalidate>
      <h3></h3><div class="mb">${body}<div class="note bad dlg-err" role="alert" hidden></div></div>
      <div class="mf">${extra}<span class="grow"></span>${cancel ? `<button type="button" class="btn" data-x>${esc(cancel)}</button>` : ''}${ok ? `<button class="btn ${okClass}" data-ok>${esc(ok)}</button>` : ''}</div></form>`;
    $('h3', bg).textContent = title;
    if (rawTitle) $('h3', bg).setAttribute('data-noi18n', ''); // a title someone typed
    const form = $('form', bg), err = $('.dlg-err', bg);
    const start = new Map();
    const snapshot = () => $$('input, select, textarea', form).forEach((el) => start.set(el, el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value));
    const touched = () => $$('input, select, textarea', form).some((el) => start.has(el) && start.get(el) !== (el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value)) || form.dataset.touched === '1';
    let done = false;
    const close = (v) => {
      if (done) return; done = true;
      bg.remove(); document.removeEventListener('keydown', key, true);
      if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus();
      resolve(v);
    };
    const tryCancel = () => {
      if (Date.now() - opened < 400) return; // the second click of the double-click that opened it
      if (touched() && !window.confirm(tr('Close without saving? What you typed here will be lost.'))) return;
      close(null);
    };
    const key = (e) => {
      if (!bg.isConnected) return;
      const all = $$('.modal-bg');
      if (all[all.length - 1] !== bg) return; // another pop-up is open on top of this one: it handles the keys
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        const list = $('.pk-list:not([hidden])', form); // a drop-down list is open: close only that
        if (list) { list.hidden = true; return; }
        tryCancel(); return;
      }
      if (e.key === 'Tab') {
        const f = $$('button:not([disabled]), [href], input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', form).filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !form.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !form.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && form.contains(document.activeElement)) { e.preventDefault(); form.requestSubmit(); }
    };
    let downOnBg = false;
    bg.addEventListener('pointerdown', (e) => { downOnBg = e.target === bg; });
    bg.addEventListener('click', (e) => {
      if (e.target === bg && downOnBg) tryCancel();
      else if (e.target.closest('[data-x]')) close(null);
    });
    let saving = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (saving) return;
      // required fields and number limits are checked by the browser first (only fields that can be seen)
      const invalid = $$('input, select, textarea', form).find((el) => !el.checkValidity() && el.offsetParent !== null);
      if (invalid) { invalid.reportValidity(); invalid.focus(); return; }
      if (!onOk) return close(true);
      const btn = $('[data-ok]', form);
      saving = true; err.hidden = true;
      if (btn) { btn.disabled = true; btn.classList.add('is-busy'); }
      try {
        const v = await onOk(form);
        if (v !== false) close(v === undefined ? true : v);
      } catch (x) {
        err.textContent = x.message || String(x); err.hidden = false;
        err.scrollIntoView({ block: 'nearest' });
      } finally {
        saving = false;
        if (btn && btn.isConnected) { btn.disabled = false; btn.classList.remove('is-busy'); }
      }
    });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(bg);
    if (onOpen) onOpen(form, { close, touch: () => { form.dataset.touched = '1'; } });
    snapshot();
    const firstField = $('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea', form);
    (firstField || $('[data-ok]', form) || form).focus();
  });
}

// Grow a text box with what is typed in it (up to a limit), like a chat app.
function autoGrow(ta, max = 260) {
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(max, ta.scrollHeight + 2) + 'px'; };
  ta.addEventListener('input', fit); fit();
}
