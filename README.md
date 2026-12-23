# Savetrio

Savetrio helps people keep track of their cards and company or family discounts. The first phase will also compare eligible savings across stores.

## Run locally

Install Node.js 22 or newer and Java 25 or newer. Then install the dependencies.

```sh
npm ci
```

Open one terminal and start the local Firebase emulators.

```sh
npm run emulators
```

In a second terminal, create the four fictional accounts and start the app.

```sh
npm run seed:emulator
npm run dev
```

Open http://localhost:5173/SaveTrio/ and log in. The emulator dashboard is at http://127.0.0.1:4000/. Local development uses the fictional `demo-savetrio` project automatically. No Firebase account, project keys or billing are needed.

| Name | Email | Local test password |
| --- | --- | --- |
| Pravin | pravin@example.com | SavetrioTest123! |
| Rahul | rahul@example.com | SavetrioTest123! |
| Amit | amit@example.com | SavetrioTest123! |
| Zoya | zoya@example.com | SavetrioTest123! |

These accounts and passwords are for the local emulator only. The seed command connects only to the fixed local emulator endpoints and refuses conflicting project or emulator settings. Running it again reuses the same accounts and profiles.

## Try the wallet

1. Log in with a test account or create a fresh account.
2. Add two cards and a company or family discount.
3. Close and reopen the app while the emulators are running. Your records remain saved.
4. Open **My profile** to check verification, log out or confirm account deletion.
5. Try logging in with a second fictional account to see a separate wallet.

The Auth emulator prints verification and password reset links in its terminal. Open a verification link and return to the profile or click **Check verification**. Google sign-in opens a fake account chooser in the emulator.

To keep the local test data when stopping the emulators, start them with the export option. When restarting after an export, import the saved data.

```sh
npm run emulators -- --export-on-exit=emulator-data
npm run emulators -- --import=emulator-data --export-on-exit=emulator-data
```

Emulator exports are ignored by Git.

## Checks

Stop the development emulators before running emulator tests. They start their own isolated local instances.

```sh
npm run typecheck
npm run lint
npm test
npm run test:rules
npx playwright install chromium
npm run test:e2e
npm run build
```

The browser tests cover phone widths of 360 and 390 pixels, registration, the Google popup, wallet persistence, editing and account deletion.

## Configuration

Copy `.env.example` to `.env.local` if you need to change a setting. `VITE_SHOW_EMAIL_PASSWORD=true` shows email and password forms by default. Set it to `false` and rebuild the site to hide them.

Live Firebase setup requires the owner's approval. The approved project must use the Spark plan, enable Google and email/password authentication, use one account per email address, enable email enumeration protection where available, and authorize the GitHub Pages hostname. Deploy the tested Firestore rules separately before enabling the live app.

See [requirements](docs/requirements.md) and [design](docs/design.md) for the project's planned phases.
