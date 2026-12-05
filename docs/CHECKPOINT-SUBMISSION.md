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

The final README includes both Node and Podman instructions and documents `MODEL_URL` and its defaults. The checked-in configuration contains only placeholders. See [verification evidence](TESTING.md) for the December 4 clean-clone check and the earlier live Gemini check.

## Checkpoint 3 — working project and outside feedback (December 4)

**Working demo:** A fresh clone ran without API keys. In Demo Library, filtering by Travis Scott, 130–145 BPM, F# minor, and Synth returned one beat, AFTER HOURS. Its card showed 140 BPM and the demo's noncommercial-use terms. A saved beat remained searchable by its personal tag after a reload. The idea API displayed a setup message when no model credentials were available.

**Screenshot:** Attach [hw6-working-demo.jpg](hw6-working-demo.jpg) in Blackboard. It shows the filters and the matching fictional demo track.

**Personal trial**

During my trial, clicking Find Beats seemed to do nothing because the matching card was below the visible area. I reported the problem and retested the fix. The app now moves to the results, and the same search showed AFTER HOURS. [Issue #7](https://github.com/ChangChi23/everyone-producer/issues/7) · [Fix PR #6](https://github.com/ChangChi23/everyone-producer/pull/6).

**Outside feedback**

A friend tried the app and said it worked well overall, although responses sometimes felt slow. I kept the current model for this release because the feedback was qualitative. My next step would be to time creative planning and clip analysis separately before comparing models for speed and output quality. [Issue #9](https://github.com/ChangChi23/everyone-producer/issues/9) · [Response](https://github.com/ChangChi23/everyone-producer/issues/9#issuecomment-7429246330).

## Checkpoint 4 — two-minute presentation (December 9)

Use the [presentation notes](PRESENTATION.md). Start the demo before your turn and paste the four-part notes and repository URL into Blackboard.

## Before clicking Submit

- Confirm the repository URL opens for the instructor.
- Verify required files are on main, not only an unmerged branch.
- Copy the actual model label accurately; do not guess a version.
- Run the README from a new clone yourself for Checkpoint 3.
- Submit each checkpoint form separately and include the repository URL in each one.
