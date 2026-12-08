'use strict';
/* SpicyMeal ERP — barcode scanning with the phone camera, and installing the system as a phone app.
   Scanning uses the browser's built-in barcode reader (Chrome on Android). Where the browser has none
   (iPhone today), the same window lets the person type the code instead. A handheld USB / Bluetooth
   scanner needs none of this: it types into whichever box is selected. */

const SCAN_INPUTS = 'input.it, input#witem, input#search, input#isearch';
const SCAN_FORMATS = ['code_39', 'code_128', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'itf', 'qr_code'];
const canUseCamera = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext;
const hasDetector = () => 'BarcodeDetector' in window;
const onPhone = () => window.matchMedia('(pointer: coarse)').matches;

// Opens the camera and resolves with the first barcode read (or what the person typed); null when closed.
function openScanner() {
  return new Promise((resolve) => {
    const live = canUseCamera() && hasDetector();
    const el = document.createElement('div');
    el.className = 'scan-back';
    el.innerHTML = `<div class="scan-box" role="dialog" aria-label="Scan a barcode">
      <div class="scan-head"><b>Scan a barcode</b><button class="btn sm" data-x>Close</button></div>
      ${live ? '<div class="scan-view"><video playsinline muted></video><div class="scan-line"></div></div><div class="muted scan-msg">Point the camera at the barcode</div>'
    : `<div class="note warn">${canUseCamera() ? 'This phone’s browser cannot read barcodes with the camera. Type the code below, or use Chrome on Android.' : 'The camera is only available on the secure (https) address. Type the code below.'}</div>`}
      <form class="row scan-manual"><input class="input grow" name="code" placeholder="…or type the code" autocomplete="off" autocapitalize="characters" dir="ltr"><button class="btn primary">OK</button></form></div>`;
    document.body.appendChild(el);
    let stream = null, timer = null, done = false;
    const finish = (v) => { if (done) return; done = true; clearInterval(timer); if (stream) stream.getTracks().forEach((t) => t.stop()); el.remove(); resolve(v); };
    el.querySelector('[data-x]').onclick = () => finish(null);
    el.addEventListener('click', (e) => { if (e.target === el) finish(null); });
    el.querySelector('form').onsubmit = (e) => { e.preventDefault(); const v = e.target.code.value.trim(); if (v) finish(v); };
    if (!live) { el.querySelector('input').focus(); return; }
    const msg = el.querySelector('.scan-msg'), video = el.querySelector('video');
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (done) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = stream; await video.play();
        let formats = SCAN_FORMATS;
        try { const ok = await window.BarcodeDetector.getSupportedFormats(); formats = SCAN_FORMATS.filter((f) => ok.includes(f)); } catch { /* use the full list */ }
        const det = new window.BarcodeDetector(formats.length ? { formats } : undefined);
        let busyNow = false;
        timer = setInterval(async () => {
          if (busyNow || done || video.readyState < 2) return;
          busyNow = true;
          try { const found = await det.detect(video); if (found.length && found[0].rawValue) { if (navigator.vibrate) navigator.vibrate(60); finish(String(found[0].rawValue).trim()); } } catch { /* frame not ready */ }
          busyNow = false;
        }, 200);
      } catch (err) {
        msg.textContent = err && err.name === 'NotAllowedError' ? 'The camera is blocked. Allow the camera for this site, or type the code below.' : 'The camera could not be opened. Type the code below.';
        msg.classList.add('neg');
      }
    })();
  });
}

// Looks the scanned code up and puts the item into the box, exactly as if it had been typed.
async function scanInto(input) {
  const code = await openScanner();
  if (!code) return;
  let it;
  try { it = await GET('/api/scan?' + qs({ code })); } catch (err) { toast(err.message, true); return; }
  input.value = input.matches('#search, #isearch') ? it.item_code : `${it.item_code} · ${it.item_name}`;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  toast(`${it.item_code} · ${it.item_name}`);
}

// A scan button beside every item box — on phones and tablets only (a desk computer has a keyboard or a handheld scanner).
function addScanButtons(root) {
  if (!onPhone() || !root.querySelectorAll) return;
  root.querySelectorAll(SCAN_INPUTS).forEach((input) => {
    if (input.dataset.scan) return;
    input.dataset.scan = '1';
    const wrap = document.createElement('span');
    wrap.className = 'scanwrap' + (input.classList.contains('grow') ? ' grow' : '');
    if (input.style.minWidth) { wrap.style.minWidth = `calc(${input.style.minWidth} + 50px)`; input.style.minWidth = '0'; } // the pair keeps the room the box asked for
    if (input.style.width === '100%') wrap.style.width = '100%';
    input.parentNode.insertBefore(wrap, input);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn scanbtn no-print'; btn.title = 'Scan a barcode'; btn.setAttribute('aria-label', 'Scan a barcode');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M14 8v8M17 8v8"/></svg>';
    btn.onclick = () => scanInto(input);
    wrap.append(input, btn);
  });
}
new MutationObserver((list) => { for (const m of list) m.addedNodes.forEach((n) => { if (n.nodeType === 1) addScanButtons(n.matches && n.matches(SCAN_INPUTS) ? n.parentNode : n); }); })
  .observe(document.documentElement, { childList: true, subtree: true });

// ───────────────────────── phone app (install) ─────────────────────────
let installEvent = null;
const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; document.dispatchEvent(new Event('wms-install-ready')); });
window.addEventListener('appinstalled', () => { installEvent = null; });
if ('serviceWorker' in navigator && window.isSecureContext) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
window.addEventListener('offline', () => toast('No internet connection — changes cannot be saved until it is back', true));
window.addEventListener('online', () => toast('Back online'));

function installCard() {
  if (isInstalled()) return '<div class="card card-b" style="max-width:420px"><h3 style="margin:0 0 4px">Phone app</h3><div class="muted">You are using the installed app.</div></div>';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<div class="card card-b stack" style="max-width:420px" id="install-card"><div><h3 style="margin:0 0 4px">Phone app</h3><div class="muted">Put SpicyMeal on your home screen so it opens like an app, full screen.</div></div>
    ${installEvent ? '<button class="btn primary" id="install-btn">Install the app</button>'
    : ios ? '<div class="note">On iPhone: tap the Share button in Safari, then “Add to Home Screen”.</div>'
      : '<div class="note">In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”. This works on the secure (https) address.</div>'}</div>`;
}
function wireInstall(root) {
  const b = root.querySelector('#install-btn');
  if (b) b.onclick = async () => { if (!installEvent) return; installEvent.prompt(); await installEvent.userChoice.catch(() => {}); installEvent = null; b.remove(); };
}
