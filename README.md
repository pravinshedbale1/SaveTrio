# Savetrio

[Open Savetrio on GitHub Pages](https://pravinshedbale1.github.io/SaveTrio/)

Savetrio helps people keep track of their cards and company or family discounts. The first phase will also compare eligible savings across stores.

## Shared card catalog

In **My cards**, tap **+ Add card**, select a card from **Choose a card** and tap **Save card**. Only the admin can enter the bank, card name and type. If your card is missing, ask the admin to add it. Every new card starts at Nobody. Use **Edit** to change visibility or pause a saved card.

Catalog administrators sign in at `#/admin` using their assigned email and password. The admin session is separate from the wallet and ends on reload. Use **Add to catalog** to publish a bank, card name and type. Choose **Edit** on a published entry and **Save changes** to update the same entry. Previously saved wallet copies keep their details.

## My circle

Open **My circle**, tap **Invite** and share the link with one person. The first acceptance or decline closes it. It expires after 48 hours. Each member can privately choose Family or Friend. Removal ends both sides of the connection. Blocking also prevents reconnection until the block is lifted.

In the wallet, choose a level above Nobody and tap **Share with my circle** to show the bank, card name and type to direct connections. Editing or pausing withdraws the label. The reach switch saves your choice for future indirect search.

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

With the emulators running, use `npm run seed:circle` to create or reuse the four accounts and connect Pravin → Rahul → Amit → Zoya. It turns on reach for Rahul and Amit. Start with a fresh emulator for exactly three links. The command preserves existing connections and respects blocks. It prepares the chain for future level 2 and 3 tests.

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

The browser tests cover registration, the Google popup, wallet persistence, editing, account deletion and responsive layouts at phone, tablet and desktop widths from 320 to 1920 pixels.

## Configuration

Copy `.env.example` to `.env.local` if you need to change a setting. `VITE_SHOW_EMAIL_PASSWORD=true` shows email and password forms by default. Set it to `false` and rebuild the site to hide them.

## Live Firebase project

The approved Firebase project is `savetrio-hackathon`. It uses the Spark plan with no billing account attached, one Standard Firestore database in Mumbai (`asia-south1`), Google and email/password authentication, one account per email address and email enumeration protection. The private-wallet Firestore rules have been deployed.

The owner can test the live backend in a separate browser session. Copy `.env.example` to `.env.live.local`, enter the approved web app's Firebase SDK configuration and set `VITE_USE_FIREBASE_EMULATORS=false`. The local configuration is ignored by Git.

```sh
npm run dev -- --mode live --host 127.0.0.1 --port 5174 --strictPort --bypass-lock
```

Open http://127.0.0.1:5174/SaveTrio/. The usual emulator app runs on port 5173. Use real account credentials only in the live preview and use the fictional test accounts only in the emulator.

The loopback address is authorized for this live test and the GitHub Pages hostname is authorized for the public site. Remove the loopback authorization when live local testing is finished. Live rules deployment requires the owner's approval and must always specify the exact project and account.

The CLI provisioned Firebase Authentication with Identity Platform on the Spark plan. Its daily limit is 3,000 active users for Google and email/password sign-in. [Firebase Authentication limits](https://firebase.google.com/docs/auth/limits)

## GitHub Pages

The current login and private wallet are the first live release. The GitHub Actions workflow checks the app on pull requests and publishes the static Vite build only from `main` after CI passes. It verifies that the public site returns the HTML from the build.

The Firebase web SDK configuration is stored in GitHub Actions settings. The production build uses the real project, while local development and automated account tests continue to use the emulator. No server credentials are needed. The `VITE_SHOW_EMAIL_PASSWORD` repository variable controls the email and password form on the next deployment.

The fictional demo and purchase comparison will be added in their planned phases.

See [requirements](docs/requirements.md) and [design](docs/design.md) for the project's planned phases.
