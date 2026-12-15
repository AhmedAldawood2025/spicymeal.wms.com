# Tour video

Records the tour of SpicyMeal ERP in the v29 look (crimson lacquer, champagne gold, depth and motion; applications
on the home page, top bar, tabs; light only): about 6 minutes in all — just under 4 minutes in English on a desktop, a driver
on a phone, then just under 2 minutes in Arabic —
with captions on screen and no sound. The mouse goes from screen to screen the way a person does: the card on the
home page or the application menu in the top bar, then the tab. The video file itself is not kept in the repository.

- **Record on the day the demo database is made.** The demo's "today" is the day it was created; a day later the
  daily screens (orders, routes) are empty and the table scenes have nothing to show.
- **Demo data only.** Run it on a *copy* of a demo database (`DB_FILE=demo.db DEMO_LOGIN=1 npm run demo` on a new
  file). Everything shown is marked TEST. The script refuses to open anything inside `data/`.
- **The demo password** is passed in `DEMO_PW`; it is never written in these files.
- Needs Playwright with Chromium and ffmpeg on the computer that records. Neither is part of the system.

```
cp demo.db en.db && cp demo.db ar.db            # Arabic gets its own copy: each person's language is saved on the server
DEMO_PW=… node tour.js en.db out en phone
DEMO_PW=… node tour.js ar.db out ar
node phone-bg.js out
./make.sh out/en.webm out/phone.webm out/ar.webm out
```

`DBG=1` also saves a picture at every step, to check the recording before putting it together.
