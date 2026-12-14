'use strict';
// Background and phone frame (1280x800) for the driver section of the tour video.
//   node phone-bg.js <outdir>   → <outdir>/phone-bg.png and <outdir>/phone-frame.png
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const out = process.argv[2];
const pub = path.join(__dirname, '..', '..', 'public') + path.sep;
const b64 = (f) => fs.readFileSync(pub + f).toString('base64');
const logo = 'data:image/png;base64,' + b64('logo.png');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const ph = { x: 840, y: 41, w: 332, h: 718, r: 40, bz: 14 };
  await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:I;src:url(data:font/woff2;base64,${b64('fonts/plex-sans-latin-wght.woff2')}) format('woff2');font-weight:100 700}
    @font-face{font-family:J;src:url(data:font/woff2;base64,${b64('fonts/plex-sans-latin-wght.woff2')}) format('woff2');font-weight:100 700}
    body{margin:0;width:1280px;height:800px;overflow:hidden;font-family:I,sans-serif;color:#fff;
      background:radial-gradient(1100px 700px at 22% 18%,#c8102e 0%,#7a0b1e 46%,#1b100d 100%)}
    .txt{position:absolute;left:92px;top:150px;width:640px}
    img{width:86px;filter:drop-shadow(0 10px 22px rgba(0,0,0,.35))}
    i{display:block;font-style:normal;font-size:15px;font-weight:700;letter-spacing:.3em;color:#f6b823;text-transform:uppercase;margin:18px 0 6px}
    h1{margin:0 0 26px;font-family:J,I,sans-serif;font-size:58px;font-weight:700;letter-spacing:-.03em;line-height:1.05}
    ul{margin:0;padding:0;list-style:none} li{position:relative;padding-left:30px;font-size:22px;line-height:1.4;margin:0 0 16px;color:#f6ebe5}
    li:before{content:"";position:absolute;left:4px;top:11px;width:10px;height:10px;border-radius:50%;background:#f6b823;box-shadow:0 0 0 5px rgba(246,184,35,.18)}
  </style></head><body>
    <div class="txt"><img src="${logo}" alt=""><i>Driver · phone</i><h1>The same look,<br>on the phone</h1><ul>
      <li>Today's route: every pick-up and delivery, in order</li>
      <li>One tap when loaded, one tap when delivered</li>
      <li>Tasks from the office, ticked off on the road</li>
      <li>Installs on the home screen like an app</li></ul></div></body></html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(out, 'phone-bg.png') });
  const bg = 'data:image/png;base64,' + fs.readFileSync(path.join(out, 'phone-bg.png')).toString('base64');
  await p.setContent('<!doctype html><html><body style="margin:0"></body></html>');
  const png = await p.evaluate(async ([bg, ph]) => {
    const img = new Image(); img.src = bg; await img.decode();
    const c = document.createElement('canvas'); c.width = 1280; c.height = 800; const x = c.getContext('2d');
    const rr = (X, Y, W, H, R) => { x.beginPath(); x.roundRect(X, Y, W, H, R); };
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 70; x.shadowOffsetY = 34;
    rr(ph.x - ph.bz, ph.y - ph.bz, ph.w + 2 * ph.bz, ph.h + 2 * ph.bz, ph.r + ph.bz); x.fillStyle = '#0e0a09'; x.fill();
    x.shadowColor = 'transparent';
    x.globalCompositeOperation = 'destination-over'; x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-over';
    rr(ph.x - ph.bz, ph.y - ph.bz, ph.w + 2 * ph.bz, ph.h + 2 * ph.bz, ph.r + ph.bz); x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 1.5; x.stroke();
    x.globalCompositeOperation = 'destination-out'; rr(ph.x, ph.y, ph.w, ph.h, ph.r); x.fill();
    return c.toDataURL('image/png');
  }, [bg, ph]);
  fs.writeFileSync(path.join(out, 'phone-frame.png'), Buffer.from(png.split(',')[1], 'base64'));
  await b.close();
})();
