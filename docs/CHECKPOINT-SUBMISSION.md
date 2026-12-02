# HW6 checkpoint submission draft

Repository URL: https://github.com/ChangChi23/everyone-producer

These are prepared answers, not proof that any Blackboard form has been submitted. Copy each field into the matching form and review before submitting.

## Checkpoint 1 — idea and plan (December 2, before class)

**Project name:** everyone producer

**Scope sentence:** Independent musicians waste time opening YouTube beats one by one to check whether they fit a song idea. The smallest version is a one-screen workspace that helps them find and evaluate a matching beat.

**MVP:** Users describe a creative idea or specify artist/type, BPM, key, instrument and usage preferences. The app searches YouTube candidates and displays known metadata and creator-stated license evidence. Users can save results and add tags. An optional Gemini workflow requests observations and creative suggestions about a selected 30–90-second public-video clip. Unknown information remains unknown; the app does not grant music rights or download audio.

**Planning files:** README.md, SPEC.md, AGENTS.md.

**Agent and model:** Codex / Astra (model label recalled by the project owner; precise version not recorded).

**Actual planning prompt:**

> 标签化搜索是可以的 但是我想做到 我输入一段话 或者我的想法 就可以做到特别化的搜索 比如会按照推荐去给你推送伴奏 就不止标签这些 而是可以读取rapper的想法

**How this shaped the plan:** This request led us to add a conversational creative brief and follow-up refinement instead of making manual tags the only entry point.

## Checkpoint 2 — repository structure (December 2, before class)

The repository contains TypeScript/React application code, server-side API routes, setup and usage instructions, configuration defaults, .env.example, .gitignore, and tests. Demo mode requires no keys. API keys must remain in ignored local configuration or server-side secrets.

The initial development history came from Sites. The checkpoint-preparation changes are submitted through a real feature branch and PR; the earlier commits are not represented as reviewed PRs.

Verified on December 2 from a separate clean clone: dependency installation, 19 tests, typecheck, production build, development startup, production-preview startup, and clear missing-key responses all passed.

Current limitation: YouTube and Gemini integration code exists, but a successful real-key end-to-end run is not yet recorded. Do not claim that a real beat has been analyzed. See docs/TESTING.md for verification evidence.

## Later checkpoints — not completed by this draft

- December 4: run from a fresh clone, demonstrate the actual promised workflow, capture screenshot/recording, obtain real outside feedback, create an issue and address it in a PR or reasoned reply.
- December 9: present problem, working demo, tester feedback/change, and tradeoff/next step in about two minutes.

## Before clicking Submit

- Confirm the repository URL opens for the instructor.
- Verify required files are on main, not only an unmerged branch.
- Copy the actual model label accurately; do not guess a version.
- Submit both checkpoint forms separately and retain their confirmation.
