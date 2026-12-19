# SpicyMeal mobile app (iOS and Android)

One Expo (React Native) app for both phones. It talks to the same server as the website
(`../spicymeal-wms`), signed in with a token from `POST /api/app/login`. The plan it follows is the
"SpicyMeal WMS mobile app plan" document.

## What is in it now (step 1)

- Sign-in, first-sign-in password change, sign-out, English and Arabic (right to left without a restart).
- Optional Face ID or fingerprint unlock when the app opens or comes back after 5 minutes.
- **Drivers:** Today (pickups with item totals, "Loaded", stops in order, "Delivered") and My Tasks
  ("Mark done" with a note). Both screens keep the last answer on the phone and show it with no signal.
  "Loaded", "Delivered" and "Mark done" made with no signal wait on the phone and are sent, in order, when
  the signal returns.
- Every other role sees a link to the website until its screens are built.

## Run it

```bash
npm install
npm test          # logic tests (queue, Arabic, dates), no phone needed
npm run typecheck
npx expo start    # then open in a development build on a phone
```

The app uses native modules (secure storage, Face ID, SQLite), so it runs in a development build, not Expo Go:
`npx eas-cli@latest build --profile development --platform ios` (or `android`).

The server address is `extra.apiUrl` in `app.json` (the live site by default).

## Build and publish

Builds run on Expo's servers, so no Mac is needed:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform all
```

The first build asks for the Apple and Google accounts (First Taste Company) and creates the signing keys.
Bundle id and package name: `com.firsttaste.spicymeal`.
