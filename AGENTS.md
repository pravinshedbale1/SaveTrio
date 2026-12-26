# Savetrio project rules

Read this file at the start of every chat. Use [requirements](docs/requirements.md) as the main product specification, [design](docs/design.md) and [decisions](docs/decisions.md) for implementation, and [idea](docs/idea.md) and [research](docs/research.md) for product context. Read [EVIDENCE.md](EVIDENCE.md) to see the latest completed step.

## Working rules

- Keep changes local and uncommitted by default. Commit, push, open or update a pull request or merge request, or merge only when the user explicitly asks for that action. Approval for one action does not authorize the others.

- Use simple, correct English in the app and all files, including when the user's messages contain typing mistakes.
- Use one branch and one pull request for every step. Never push directly to main. Start from the latest main, or continue the existing branch for the same step. Include the relevant requirement numbers in every PR, for example R4 and R5.
- Follow the phases in `docs/requirements.md`. Finish and verify the current phase before starting the next. Use AI offer reading only after phases 1–4 are complete.
- Make routine decisions yourself and record them in `docs/decisions.md`. Stop for approval only if an action costs money, deletes data or needs a secret.
- Require tests for every new feature. For every Firestore security rule, test both an allowed action and a denied action using fictional accounts.
- Record each completed step in `EVIDENCE.md` with its actual stage, model, reasoning level, reason for the level, Codex capability, result, what went wrong, what changed or was rejected, and a proof link. Preserve earlier entries.

## Technology and safety

- Use React, TypeScript, Vite and Tailwind CSS for a phone-friendly web app. Host static files on GitHub Pages and use hash routes.
- Use Firebase Spark only for Google popup login, email/password login and Firestore. No Cloud Functions, Cloud Storage, billing or custom server. Deploy Firestore rules separately from the website.
- Keep each person's full card list private. Others may discover only the cards the owner allows, up to their chosen maximum level. Default visibility is Nobody.
- Level 2 and 3 records, search results and pending requests must never expose an indirect person's name, photo, email or user ID. After acceptance, only the two participants may see each other's names through authorized name records.
- Always find helpers using prepared circle records. Never search friend by friend. Show the age of saved results, and enforce current permissions on Ask and Yes. Keep unproven live routes disabled as described in the design.
- Use deterministic code and integer paise for money calculations. AI never calculates prices. Keep pay-now amounts and later cashback separate and follow offer eligibility and combination rules.
- Never ask for or store card numbers, CVVs, card expiry dates or OTPs.
- Send passwords only to Firebase Authentication. Never store or print passwords in Firestore, logs, code or committed files. Fictional passwords for local test accounts are the only exception.
- Keep office code, real customer data, credentials and secret keys out of the repository. All demo people and companies must be fictional. The public demo uses local data without Firebase calls.
- Savetrio never handles money, charges commission or grants access to another person's card. The card owner places the order. Follow the bank, offer and payment warnings in the requirements.

## Folder plan

| Path | Purpose |
| --- | --- |
| `docs/` | Idea, research, requirements, technical design and decisions |
| `src/pages/` | Phone screens and routes |
| `src/components/` | Shared interface components |
| `src/data/` | All authentication and database access, including Firebase and fictional demo adapters |
| `src/lib/` | Pure business logic, including price calculations and permitted status changes |
| `tests/` | Feature tests and local Firestore Emulator tests |
| `firestore.rules`, `firebase.json` | Database permissions and emulator settings |
| `.github/workflows/` | Free CI, Pages deployment and the weekly check |
| `.codex/` | Project defaults and focused review agents |

## Main commands

The repository now contains the phase 1 authentication and private wallet screens. Use these commands during development:

| Command | Purpose |
| --- | --- |
| `npm ci` | Install dependencies using the lockfile |
| `npm run dev` | Run the web app locally |
| `npm run emulators` | Start local Firebase Auth and Firestore emulators (no real project keys) |
| `npm run seed:emulator` | Create four fictional local accounts and profiles |
| `npm run typecheck` | Check TypeScript |
| `npm run lint` | Check code quality |
| `npm test` | Run feature and calculation tests |
| `npm run test:rules` | Run permission and authentication tests against local emulators |
| `npm run test:e2e` | Test phone screens and the Google popup against local emulators |
| `npm run build` | Build the static site for GitHub Pages |
| `git status --short --branch` | Check the branch and working changes |
| `gh pr create --base main` | Open the step's PR with requirement numbers and proof |

`npm run dev` opens the login or private wallet screen. Hash routes are handled by React Router. Firebase initialization and all future authentication/database adapters belong in `src/data/`; pages and components must not import Firebase SDKs directly. Tailwind CSS is enabled through the Vite plugin. Firestore rules allow owner-only profile, card and discount access and deny other records by default. Run `npm run test:rules` to verify the rules and authentication. Local emulator configuration uses the fictional `demo-savetrio` project and does not require `.env` values.

## Code Review Rules

1. **Money calculation.** Check integer paise, eligibility, limits, delivery, cashback, caps, rounding, permitted combinations and ordering. Use `money_checker` for focused review.
2. **Private data.** Check Firestore permissions through direct database access as well as the screens. Verify allowed and denied paths, visibility, blocks, anonymous identities, stale routes, credentials and the local demo. Use `security_reviewer` for focused review.
3. **Status changes.** Check permitted actors, next states, server-time expiry, both approvals for the same agreement revision, retries and concurrent updates. Reject invalid or repeated transitions without changing the previous valid state.

Both reviewers are report-only agents. They return findings to the parent and leave files unchanged. For sandbox-enforced read-only reviews, run them from a read-only parent session because custom agents inherit session permissions.

## Done means

- The step satisfies its numbered requirements and stays within the current phase.
- Relevant tests pass, including allowed and denied security tests. Run type, lint and build checks as available, and test changed screens at phone widths.
- Review findings are addressed or documented honestly with any remaining limitation. Never claim an unrun check passed.
- Update requirement status, decisions and evidence when appropriate. When the user requests a PR, include requirement numbers, test results and proof. A phase is done when its end goal works and all its required checks pass.
