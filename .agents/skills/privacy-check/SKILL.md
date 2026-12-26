---
name: privacy-check
description: Review Savetrio for leaks of card lists, names, discounts, passwords and secret keys when asked for a privacy check.
---

Read AGENTS.md and docs/design.md. Use security_reviewer for a report-only review. Trace data through screens, account switches, storage, logs, network calls and demo code. Check indirect identities and who can read each field.

Read firestore.rules and tests/firestore.rules.test.ts. Check direct reads, lists and writes by owners, strangers and signed-out users. Run npm run test:rules locally and flag missing allow or deny cases.

Scan tracked and new files, Git history, workflows and built assets for secrets. Show paths only for matches. Distinguish public client settings and fictional emulator data from secrets. Report confirmed leaks with locations, gaps and checks run. Never print private values or edit code.
