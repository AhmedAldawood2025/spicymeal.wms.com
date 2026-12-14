# Tour video

The script follows the v28 screens (application launcher, top bar, tabs; light only). The video file made earlier
shows the older look: record again to get one of the new look.

Records the five-minute tour of SpicyMeal ERP: about 3½ minutes in English (desktop, then a driver on a phone)
and 1½ minutes in Arabic, with captions on screen and no sound.

- **Demo data only.** Run it on a *copy* of a demo database (`npm run demo` on an empty database). Everything shown is
  marked TEST. The script refuses to open anything inside `data/`.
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
