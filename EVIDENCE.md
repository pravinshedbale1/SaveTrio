# Savetrio hackathon evidence

Record one row and one detailed entry for every completed step. The model and reasoning level are the ones actually used. Link verifiable work such as a commit, PR, test result or deployed demo. Add the reason the chosen model and level fit the step. Keep the evidence free of credentials and real customer data.

| Step | Stage | Model and level | Codex capability | Proof link |
| --- | --- | --- | --- | --- |
| 1. Idea and research | Understand | GPT-6.2 Sol · High | Web research and file editing | [Idea](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/idea.md), [research](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/research.md) |
| 2. Requirements | Plan | GPT-6.2 Sol · Medium | Plan mode, file editing and document checks | [Requirements](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/requirements.md) |
| 3. Technical design | Plan | GPT-6.3 Astra · Medium | Plan mode, technical research, design and checks | [Design](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/design.md), [decisions](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/decisions.md) |
| 4. Save documentation on GitHub | Document | GPT-6.3 Astra · Medium | Git and GitHub CLI | [Initial commit](https://github.com/pravinshedbale1/SaveTrio/commit/905605828ffef595bb80c96fdce2a83c7b5b3429) |
| 5. Project instructions and reviewers | Document | GPT-6.2 Sol · Medium | Repository setup, Codex configuration and custom agents | [Setup branch changes](https://github.com/pravinshedbale1/SaveTrio/compare/main...codex/setup-project-guidance) |

Model and reasoning levels were verified against the local Codex session metadata for these steps. The reasons below explain how the recorded choices fit the tasks. The eight hackathon stages are Understand, Plan, Build, Test, Review, Document, Ship and Automate. Build, app testing, code review, live deployment and weekly automation will receive their own entries when performed.

## Step 1 — Idea and research

- **Date** — 23 December 2026.
- **Requirements** — Project idea and initial scope, later linked to R1–R32.
- **Model and level** — GPT-6.2 Sol, High. Higher reasoning fits comparing several competitors, preserving the full idea and checking originality claims against sources.
- **Work** — Created `docs/idea.md` and `docs/research.md`. Checked competitor websites and app listings, found historical Credwise research, and confirmed the bank rules source. The unidentified Play Store app remained unverified.
- **Checks** — Verified document formatting and recorded research dates and links.
- **Proof** — [Committed idea and research](https://github.com/pravinshedbale1/SaveTrio/commit/905605828ffef595bb80c96fdce2a83c7b5b3429).

## Step 2 — Requirements

- **Date** — 23 December 2026.
- **Requirements** — R1–R32.
- **Model and level** — GPT-6.2 Sol, Medium. Fits structured planning, clear writing and checking each feature against the original idea.
- **Work** — Created `docs/requirements.md` with 14 sections, 32 numbered requirements, five phases, testable completion criteria, risks and a coverage table.
- **Checks** — Verified requirement numbers, required fields, phase assignments, status rows and table formatting.
- **Proof** — [Requirements document](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/requirements.md).

## Step 3 — Technical design

- **Date** — 23 December 2026.
- **Requirements** — R1–R32, especially R9 and R12–R25.
- **Model and level** — GPT-6.3 Astra, Medium. Fits complex architecture, Firestore permission checks, anonymous routing and quota calculations.
- **Work** — Created `docs/design.md` and `docs/decisions.md` with data records, access rules, a three-level routing diagram, state transitions, phone screens, resource estimates and 20 major decisions. Recorded limitations of offline forwarding, private refusal and rule lookup limits.
- **Checks** — Verified decision consistency, section links, Markdown tables and read/write arithmetic. Firebase Emulator tests remain part of the implementation and test stages.
- **Proof** — [Technical design](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/design.md), [decision record](https://github.com/pravinshedbale1/SaveTrio/blob/905605828ffef595bb80c96fdce2a83c7b5b3429/docs/decisions.md).

## Step 4 — Save documentation on GitHub

- **Date** — 23 December 2026.
- **Requirements** — R28–R30 documentation and public repository preparation.
- **Model and level** — GPT-6.3 Astra, Medium. The existing session handled the initial commit and push.
- **Work** — Committed and pushed all five documents to the public GitHub repository as explicitly requested. This initial commit preceded the branch-and-PR rule.
- **Checks** — Confirmed the staged files, clean Git working directory, public visibility and remote commit link.
- **Proof** — [Commit 9056058](https://github.com/pravinshedbale1/SaveTrio/commit/905605828ffef595bb80c96fdce2a83c7b5b3429).

## Step 5 — Project instructions and reviewers

- **Date** — 23 December 2026.
- **Requirements** — R9, R27, R29 (project workflow and review preparation).
- **Model and level** — GPT-6.2 Sol, Medium. Fits focused repository setup, configuration validation and a consistent everyday default for later work.
- **Work** — Added `AGENTS.md`, this evidence log, a project model default, and report-only security and money calculation reviewers. The reviewers inherit the parent session's permissions. The app commands are planned for phase 1.
- **Checks** — Verified the earlier models and levels from session metadata, parsed all three TOML files, checked the custom agent fields against Codex documentation and verified the five evidence entries and three review rules. The reviewers have yet to be run on app code.
- **Proof** — [Setup branch changes](https://github.com/pravinshedbale1/SaveTrio/compare/main...codex/setup-project-guidance).
