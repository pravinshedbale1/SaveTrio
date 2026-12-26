---
name: feature-check
description: Run local checks and find missing requirements when reviewing a Savetrio feature or step.
---

Read the diff and docs/requirements.md. Use the requested scope or the current step from EVIDENCE.md and Git history.

Run npm run lint, npm test, npm run test:rules, npm run typecheck and npm run build. Use local emulators. Continue after failures and report each result, warning or blocked check.

Compare each relevant numbered requirement with the code and tests. Cite files for what works and list missing behavior and unverified items by number. Keep later phases separate. Report only.
