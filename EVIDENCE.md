# Savetrio hackathon evidence

Record one row and one detailed entry for every completed step. Use the actual model, reasoning level, result and proof. Record what went wrong and what I changed or rejected. Keep the evidence free of credentials and real customer data.

| Step | Stage | Model and level | Codex capability | Proof link |
| --- | --- | --- | --- | --- |
| 1. Idea and research | Understand | GPT-6.2 Sol, High | Web search to check the research | [Idea](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/idea.md), [Research](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/research.md) |
| 2. Requirement document, phase wise | Plan | GPT-6.2 Sol, Medium | Plan mode | [Requirements](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/requirements.md) |
| 3. Design the database and flow | Plan | GPT-6.3 Astra, Medium | Plan mode with a stronger model | [Design](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/design.md), [Decisions](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/decisions.md) |
| 4. Set up Codex for this repo | Plan | GPT-6.2 Sol, Medium | AGENTS.md, custom agents, config.toml | [PR #1](https://github.com/pravinshedbale1/SaveTrio/pull/1) |
| 5. Project setup and GitHub checks | Build | GPT-6 Luna, High | GitHub Actions, @codex review | [PR #2](https://github.com/pravinshedbale1/SaveTrio/pull/2) |
| 6. Login and private wallet | Build, Test, Review | GPT-6.2 Sol, Medium | Firebase Emulator Suite, Playwright, security reviewer | [PR #3](https://github.com/pravinshedbale1/SaveTrio/pull/3) |
| 7. Live Firebase setup | Ship | GPT-6.2 Sol, Medium | Firebase CLI, authenticated API verification, browser smoke test | [Firebase project](https://console.firebase.google.com/project/savetrio-hackathon/overview) |
| 8. GitHub Pages deployment | Ship, Automate | GPT-6.2 Sol, Medium | GitHub Actions, GitHub CLI, production browser test | [Live site](https://pravinshedbale1.github.io/SaveTrio/), [CI and deployments](https://github.com/pravinshedbale1/SaveTrio/actions/workflows/ci.yml) |
| 7. Price calculation and result | Build | GPT-6.2 Sol, High | Tests first and the model test in worktrees | [PR #6](https://github.com/pravinshedbale1/SaveTrio/pull/6) |
| 8. Make four skills | Build | GPT-6.2 Sol, Medium | Skills with `$skill-creator` | [PR #8](https://github.com/pravinshedbale1/SaveTrio/pull/8) |
| 9. My circle | Build, Test, Review | GPT-6.2 Sol, Medium | Parallel agents, Firebase emulators, Playwright and Codex review | [PR #9](https://github.com/pravinshedbale1/SaveTrio/pull/9) |
| 10. Find help up to 3 levels, your main feature | Build | GPT-6.2 Sol, High | Git worktree and a test with 200 fictional people | [PR #14](https://github.com/pravinshedbale1/SaveTrio/pull/14) |

The model and reasoning level for all four steps were verified from the local Codex session metadata. The hackathon stages are Understand, Plan, Build, Test, Review, Document, Ship and Automate. Add evidence as each stage is performed.

## Step 1 — Idea and research

- **Date** — 23 December 2026.
- **Stage** — Understand.
- **Model and level** — GPT-6.2 Sol, High.
- **Why this level** — It has to understand the full idea, the research and the rules together.
- **Codex capability** — Web search to check the research.
- **Result** — Codex saved my idea and verified my competitor research. It checked the supplied websites and app listings, found the historical Credwise app and corrected claims about CardMatch, Xare and Save8. The unidentified Play Store app remains unverified.
- **What went wrong** — My first idea was too big for one month.
- **What I changed or rejected** — I removed EMI, full chat and work email checks from version 1. In my earlier chat, Codex said to keep friend-of-friend and company discounts for later. I kept both because they make my app different. I also decided to use ready records, so the app does not search friend by friend.
- **Proof** — [Idea document](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/idea.md), [Research document](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/research.md).

## Step 2 — Requirement document, phase wise

- **Date** — 23 December 2026.
- **Stage** — Plan.
- **Model and level** — GPT-6.2 Sol, Medium.
- **Why this level** — The idea is clear. Now it only has to write it properly.
- **Codex capability** — Plan mode.
- **Result** — Created the requirements document with 14 sections, 32 numbered requirements across five phases and testable completion criteria. Codex checked the requirement numbers, status tables and coverage against the project idea.
- **What went wrong** — My initial idea left some rules open, including whether uncertain offers could be combined and how long a request should stay open.
- **What I changed or rejected** — I made the rules clearer. Both offers must explicitly allow combining. A purchase can use at most one helper, and company or family discounts from other users work only at level 1. I added a 24-hour request limit and the right to delete account data.
- **Proof** — [Requirements document](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/requirements.md).

## Step 3 — Design the database and flow

- **Date** — 23 December 2026.
- **Stage** — Plan.
- **Model and level** — GPT-6.3 Astra, Medium.
- **Why this level** — This is the hardest part. There is no server, so the design itself must be fast and must protect private data.
- **Codex capability** — Plan mode with a stronger model.
- **Result** — Created the design and decision documents, including Firestore collections, privacy rules, a three-level routing diagram, request and order states, phone screens and read/write estimates. Recorded 20 design decisions and checked their consistency, links and quota arithmetic.
- **What went wrong** — A straightforward level 3 acceptance needed 12 rule document lookups, above Firestore's per-operation limit of 10. The full card update example could also exceed the free daily read allowance. An offline intermediary delays updates to ready records.
- **What I changed or rejected** — I kept ready records with visible update times and live permission checks on Ask and Yes. Codex proposed splitting the longest route check across an atomic batch. This design still needs emulator testing. Any route that fails the checks stays available only in the fictional demo until it can be made safe.
- **Proof** — [Design document](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/design.md), [Decision document](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/decisions.md), [Initial documentation commit](https://github.com/pravinshedbale1/SaveTrio/commit/905605828ffef595bb80c96fdce2a83c7b5b3429).

## Step 4 — Set up Codex for this repo

- **Date** — 23 December 2026.
- **Stage** — Plan.
- **Model and level** — GPT-6.2 Sol, Medium.
- **Why this level** — Normal setup work with clear instructions.
- **Codex capability** — AGENTS.md, custom agents, config.toml.
- **Result** — Created project rules, a hackathon evidence log, GPT-6.2 Sol with medium reasoning as the project default, and two report-only custom agents for security and money calculations. Codex opened all 10 repository files, parsed all three TOML files, and checked the agent instructions, local Markdown links, table formatting and four evidence entries.
- **What went wrong** — The first TOML check failed because the installed Python did not include the required parser. Codex used a separate parser and successfully reran the check. Codex documentation also confirmed that custom agents inherit the parent session's permissions.
- **What I changed or rejected** — I kept both reviewers with explicit report-only instructions. A read-only parent session provides sandbox enforcement during reviews. I adopted one branch and one pull request for every step, so this setup is on its own branch for my review.
- **Proof** — [PR #1 — Codex project setup](https://github.com/pravinshedbale1/SaveTrio/pull/1).

## Step 5 — Project setup and GitHub checks

- **Date** — 23 December 2026.
- **Stage** — Build.
- **Model and level** — GPT-6 Luna, High.
- **Why this level** — Clear and standard setup work, so the cheapest model can do it.
- **Codex capability** — GitHub Actions, @codex review.
- **Result** — Set up the empty React, TypeScript and Vite app with Tailwind, hash navigation, Firebase SDK and local emulators, locked Firestore rules, and GitHub Actions checks. `npm run lint`, `npm test` (1 test), `npm run test:rules` (1 emulator test) and `npm run build` all passed.
- **What went wrong** — Initial build checks found missing React and Node type packages and a rules-test file path issue. Added the type packages and corrected the test path; the checks then passed.
- **What I changed or rejected** — Added the starter shell, emulator configuration, denied-by-default rules and checks. Kept product features out of this step.
- **Proof** — [PR #2 — Project setup](https://github.com/pravinshedbale1/SaveTrio/pull/2).

## Step 6 — Login and private wallet

- **Date** — 23 December 2026.
- **Stage** — Build, Test and Review.
- **Model and level** — GPT-6.2 Sol, Medium, verified in the local session metadata.
- **Why this level** — The login and wallet requirements are clear, and the account lifecycle and private data rules need careful implementation and verification.
- **Codex capability** — Firebase Emulator Suite, React feature tests, Playwright phone browser tests and the report-only security reviewer.
- **Result** — Implemented R1, R2, R3 and the wallet work for R4, R8 and R9. Email/password and Google popup accounts share UID-based profiles. The four fictional seed accounts work locally. TypeScript, lint, static build, 11 feature tests, 8 emulator tests and 2 browser tests passed. The browser reopened two cards and a discount after the app closed, and checked both sign-in methods and both deletion flows. The seed test confirmed idempotent creation and rejected a conflicting project setting.
- **What went wrong** — A feature test initially clicked before loading finished. An integration test found a synchronous validation error, and a seed test used the wrong local account-list endpoint. The Google popup test also encountered delayed optional remote UI assets. The first GitHub CI run failed because Firebase CLI now requires Java 25 or newer. The security reviewer found grouped and Unicode long-number bypasses, insufficient recent-auth checks for deletion and stale wallet edits.
- **What I changed or rejected** — Waited for the form to load, made save methods consistently asynchronous, corrected the emulator endpoint and made the popup test independent of optional remote styling. Updated the CI and README Java version to 25. Expanded sensitive-number validation, required recent authentication, rejected stale edits, and retained a minimal account retirement marker to prevent old sessions recreating deleted profiles. Kept all data private and all real Firebase configuration and deployment pending the owner's approval. R4 purchase eligibility and R8 purchase cleanup will be verified when purchases exist. Phase 1 is still in progress.
- **Proof** — [PR #3](https://github.com/pravinshedbale1/SaveTrio/pull/3), [Authentication and rule tests](https://github.com/pravinshedbale1/SaveTrio/tree/codex/login-private-wallet/tests), [Phone browser test](https://github.com/pravinshedbale1/SaveTrio/blob/codex/login-private-wallet/tests/browser/wallet.spec.ts).

### PR #3 review follow-up — R2

- **Stage and capability** — Review and Test using GPT-6.2 Sol, Medium, Firebase Auth Emulator, browser and feature regression tests.
- **Finding** — A PR review identified that the wallet's long-number filter also rejected valid authentication passwords after Firebase's hosted password reset.
- **Change** — Leave credential validation to Firebase Authentication and retain sensitive-number validation for profile names and wallet records. Added regression checks for registering and logging in with long digit sequences and logging in after resetting a password.
- **Result** — TypeScript, lint, static build and 13 feature tests passed locally. The updated emulator tests passed in CI. The first browser test filled the previous login form before the reset route finished loading, so the reset request was never submitted. Waiting for the reset and login headings fixed the test. The full phone wallet and password-reset browser flow passed locally. The report-only security review found no new issues.
- **Proof** — [PR #3](https://github.com/pravinshedbale1/SaveTrio/pull/3).

## Step 7 — Live Firebase setup

- **Date** — 23 December 2026.
- **Stage** — Ship.
- **Model and level** — GPT-6.2 Sol, Medium.
- **Why this level** — Project setup is straightforward, but checking the account, billing and live database permissions needs care.
- **Codex capability** — Firebase CLI, authenticated API verification and browser smoke test.
- **Result** — The owner approved and activated `savetrio-hackathon`. Created the web app and the default Standard Firestore database in Mumbai with deletion protection. Deployed the tested private-wallet rules and enabled Google and email/password authentication. Verified that billing is disabled, no billing account is linked, email enumeration protection is enabled and accounts use one email address. The live preview reached the real Google sign-in page and returned a neutral error for a fictional unregistered email. Two unauthenticated Firestore requests returned HTTP 403. Lint, TypeScript, build and all 13 feature tests passed locally. No live test accounts were created. Successful sign-in and wallet saves by the owner still need to be checked. The GitHub Pages site is a later step.
- **What went wrong** — Firebase activation initially returned permission denied until the owner accepted Firebase's terms. The Firestore API had to be enabled before database creation. After auth provisioning, one early verification read returned incomplete configuration, which a later read confirmed was correct.
- **What I changed or rejected** — Used the explicitly approved account and existing project, left billing disabled and deployed only the database rules and auth providers. Created a separately configured local live preview, kept the emulator available and kept the SDK settings out of Git. The CLI provisioned Authentication with Identity Platform on Spark, subject to its 3,000 daily active user limit for Google and email/password. Used the owner-approved support email for Google sign-in without including it in the repository.
- **Proof** — [Firebase project](https://console.firebase.google.com/project/savetrio-hackathon/overview), [Authentication settings](https://console.firebase.google.com/project/savetrio-hackathon/authentication/providers), [Firestore rules](https://console.firebase.google.com/project/savetrio-hackathon/firestore/databases/-default-/rules), [Tested rules and app](https://github.com/pravinshedbale1/SaveTrio/pull/3).

### Live preview follow-up — R9 responsive layout

- **Stage and capability** — Build and Test using GPT-6.2 Sol, Medium, AGENTS.md rules and Playwright browser tests.
- **Finding** — The owner noticed that the desktop preview was confined to a 560 px phone-width shell.
- **Change** — Removed the shell width restriction and provided a responsive sign-in layout, wallet sidebar, multi-column record grid, two-column editors and profile layout. Small screens keep stacked controls.
- **Result** — TypeScript, lint, 13 feature tests and build passed. A new emulator browser test verified login, wallet, card and discount editors and profile at 320, 360, 390, 768, 1024, 1440 and 1920 pixels without horizontal scrolling. Visually checked the desktop and mobile layouts. The live preview loaded the new layout. No Firebase configuration or permissions were changed.
- **Proof** — [PR #4](https://github.com/pravinshedbale1/SaveTrio/pull/4).

## Step 8 — GitHub Pages deployment

- **Date** — 23 December 2026.
- **Stage** — Ship and Automate.
- **Model and level** — GPT-6.2 Sol, Medium.
- **Why this level** — Static deployment is a standard task, with careful attention to build configuration and production verification.
- **Codex capability** — GitHub Actions, GitHub CLI and production browser test.
- **Result** — Enabled GitHub Pages with GitHub Actions for the public repository and configured the approved Firebase web settings in Actions. The deployment job runs only on main after all checks pass. It publishes the static Vite build and checks that the public HTML matches the build. The production build passed locally, including hashed routes, refreshes, correct asset paths and signed-out access protection. Lint, TypeScript and 13 feature tests passed. The public URL and CI deployment run provide release proof.
- **What went wrong** — The site had no Pages publishing source, so the real Firebase backend was available only through the local preview. The first attempt to merge the prerequisite PR used an abbreviated commit ID, which GitHub rejected. The security reviewer identified a future risk of older commits deploying after newer commits if CI finished out of order.
- **What I changed or rejected** — Merged the tested live Firebase and responsive layout PR using its full commit ID, enabled the Pages workflow, cancelled superseded CI runs on the same branch and kept the Firebase settings out of source control. The owner requested the Phase 1 website early. The fictional demo and purchase comparison stay in their planned phases, and test accounts remain in the emulator.
- **Proof** — [Live site](https://pravinshedbale1.github.io/SaveTrio/), [GitHub Actions](https://github.com/pravinshedbale1/SaveTrio/actions/workflows/ci.yml), [GitHub Pages deployments](https://github.com/pravinshedbale1/SaveTrio/deployments), [PR #5](https://github.com/pravinshedbale1/SaveTrio/pull/5).

## Step 7 — Price calculation and result

- **Stage** — Build
- **Model and level** — GPT-6.2 Sol, High
- **Why this level** — Many offer rules can clash. A small mistake shows a wrong price.
- **Codex capability** — Tests first, and the model test in worktrees.
- **Result** — The results page ranks options by final cost. The ₹80,000 example showed ₹76,000 due now and ₹74,000 after cashback. The two approved discounts gave ₹71,000. Lint, all 25 tests and the production build passed. Vite warned about the 886.19 kB JavaScript bundle. Earlier checks passed all 8 emulator tests and 4 browser tests.
- **What went wrong** — A combined offer with more cashback than the remaining price stopped the whole comparison. Browser navigation could also show an old total after an edit.
- **What I changed or rejected** — I added a failing test across two stores, then skipped only the invalid pair. The card-only price of ₹4,000 and company-only price of ₹5,000 stayed visible alongside the other store. I cleared old totals when inputs or wallet data changed.
- **Proof** — [PR #6](https://github.com/pravinshedbale1/SaveTrio/pull/6), [regression test](https://github.com/pravinshedbale1/SaveTrio/blob/537e041/tests/prices.test.ts), [phone test](https://github.com/pravinshedbale1/SaveTrio/blob/537e041/tests/browser/wallet.spec.ts).

## Phase 1 · Purchase comparison (R4–R7)

- Stage — Build and test. Model GPT-6.2 Sol, High. Boundary cases warranted a focused money review because a one-paisa error can change the order.
- Codex capability — Test-first implementation, money_checker review, Playwright and local Firebase emulators.
- Result — All 24 unit and screen tests, 8 emulator tests and 4 browser tests passed. Type checking, lint and build passed. The production bundle size warning remains.
- What went wrong — The browser test tried to fill cashback before selecting the instant offer. A prohibited pair could also interrupt comparison, and history navigation could show an old result.
- What changed — Select the timing first, skip forbidden pairs before calculation and clear stale results on edits and wallet changes. Purchase drafts last for the current comparison. Checkout confirmation is deferred.
- Proof — [Calculator tests](https://github.com/pravinshedbale1/SaveTrio/blob/2808b73ec0f98be873e48a32996160d24d6dcda7/tests/prices.test.ts) and [phone test](https://github.com/pravinshedbale1/SaveTrio/blob/2808b73ec0f98be873e48a32996160d24d6dcda7/tests/browser/wallet.spec.ts).

### Phase 1 · PR #6 review (R6–R7)

- Stage and capability — Codex review follow-up with GitHub CLI and Vitest. GPT-6.2 Sol, High. The price boundary needed a regression test across stores.
- Failure and change — Excess cashback in a combined option stopped all comparisons. Skip only that pair and keep validation for invalid standalone offers.
- Result and proof — Reproduced the failure first. All 25 tests passed after the fix, including the [multiple-store case](tests/prices.test.ts).

## Step 8 — Make four skills

- Stage — Build
- Model and level — GPT-6.2 Sol, Medium
- Why this level — Skills are short, but the instructions must be clear.
- Codex capability — Skills with `$skill-creator`
- Result — All four skills passed validation and appeared in Codex. Lint, 27 feature tests, 8 emulator tests, type checks and the build passed. Vite warned about the bundle size.
- What went wrong — The validator needed PyYAML. The evidence skill paused because the session model and level were unknown.
- What I changed or rejected — I installed PyYAML in a temporary folder and ran validation again. I used the confirmed model and level instead of guessing from the project settings.
- Proof — [PR #8](https://github.com/pravinshedbale1/SaveTrio/pull/8)

## Step 9 — My circle

- Stage — Build, Test, Review
- Model and level — GPT-6.2 Sol, Medium
- Why this level — The design is ready. This is a normal feature with clear rules.
- Codex capability — Parallel agents, Firebase Emulator Suite, Playwright, security reviewer and Codex review on GitHub.
- Result — Two people connected through a single-use link, marked each other privately and removed the connection on phone screens. Direct card sharing, blocking and the reach switch worked. The emulator command `npm run seed:circle` connects four fictional users in a line. All 27 feature tests, 14 emulator tests and 5 browser tests passed. Type checking, lint and build passed. Vite warned about the bundle size.
- What went wrong — An unused link could restore a removed connection. Account deletion could fail on retry after the profile was gone. A former connection could still read the inviter’s details from accepted invitations.
- What I changed or rejected — I required a link issued after removal, checked the retirement marker before retrying account deletion and replaced answered invitations with only their final state. Only inviters can list their links. Indirect discovery and help requests remain disabled.
- Proof — [PR #9](https://github.com/pravinshedbale1/SaveTrio/pull/9)

## Step 10 — Find help up to 3 levels, your main feature

- Stage — Build
- Model and level — GPT-6.2 Sol, High
- Why this level — This is the main feature. One mistake can show the wrong person or leak a name.
- Codex capability — Git worktree and a test with 200 fictional people.
- Result — In the emulator, a buyer found a card three levels away using saved records. Only the direct friend was named. One query returned 20 records for 20 friends. A repeat search used zero database calls. Sharing a saved card along the four-person line caused seven writes. The 200-person tests checked every buyer before and after changes. All 33 feature tests, 18 emulator tests and 6 browser tests passed. Lint, type checking and build passed. Vite warned about the bundle size.
- What went wrong — A fourth card of the same type could be missing from a saved record. A sender could hide a name in a card label. The app kept full outgoing copies to check for changes. A mutual friend can still show a match after a block.
- What I changed or rejected — I compared all matches when the three-card limit allowed it and compared the nearest three for crowded types. I checked labels against the catalog, stored private digests and tested denied database writes. I kept live indirect search disabled because blocks and withdrawals still need current permission checks.
- Proof — [PR #14](https://github.com/pravinshedbale1/SaveTrio/pull/14)
