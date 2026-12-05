# MVP specification — everyone producer

## Problem and audience
Independent rappers and musicians often search YouTube by artist/type, then repeatedly open videos to inspect BPM, key and license wording. They should be able to express constraints first.

## One-screen workflow
Describe an idea → review AI creative brief → choose a YouTube search direction → inspect metadata and usage → listen → optionally request a 30–90 second Gemini video/audio analysis → revise the idea or save results. Manual structured filtering remains available.

## In scope
- English interface and music terminology, black/red cyberpunk-inspired design, readable typography and responsive layout.
- Natural-language brief generation through Gemini, Ollama or llmman, with bounded follow-up context; a labeled canned demo remains available without keys.
- Official Gemini public YouTube URL input, clipped 30/60/90-second analysis, original-video timestamps and evidence-linked suggestions. No application-side media download.
- Artist/type keyword search through YouTube Data API v3; up to 50 candidates per request.
- Server-side metadata extraction from title and full description, preserving unknowns and licensing evidence.
- BPM range, exact normalized key, instrument keyword, license category, and complete-metadata filters.
- Result cards, sorting, embedded playback for live videos, source links and full descriptions.
- Browser-local favorites with user-defined searchable tags.
- Explicit demo fixtures; no invented real tracks, producers or playback.
- Error handling for missing key, malformed input, network/API failure, and empty results.

## Out of scope
Audio downloads, automatic precision BPM/key/chord measurement, all-platform crawling, exhaustive YouTube search, rights verification, payment, login, cloud favorites, long-term behavioral recommendations and autonomous mass video analysis. Suggestions are grounded in model-reported observations, not guaranteed music-production judgments.

## Stack and running
TypeScript + React + Vinext, with a Cloudflare Worker route for YouTube requests. Sites hosting integration is retained. `npm ci && npm run dev -- --host 127.0.0.1 --port 5173`. Optional live credentials: `YOUTUBE_API_KEY` for search and `GEMINI_API_KEY` for planning/listening; `GEMINI_MODEL` and `MODEL_URL` control the model configuration. `MODEL_NAME` selects a model on a compatible text endpoint. Put keys in ignored `.dev.vars`; production uses a Sites secret.

## Acceptance criteria
- Demo works without secrets; all fictional tracks are labeled.
- The Travis Scott / 130–145 BPM / F# minor / Synth example returns only AFTER HOURS.
- Unknown BPM/key never satisfies a corresponding strict filter.
- No API key appears in client code or committed files.
- A plain FREE title never implies commercial authorization; original text remains inspectable.
- Saved items survive reload; custom tags can be searched.
- All principal controls can be operated by keyboard, and mobile layout does not overflow.
- Missing key and bad BPM range produce useful messages, not crashes.
- Another human can follow README and report feedback. This requirement remains pending until an actual tester participates.

- Gemini requests require a key and never silently fall back to fabricated analysis. Invalid URLs, oversized inputs, impossible clip ranges and out-of-range timestamps are rejected.
- Editing the analyzed URL, goal or interval hides stale analysis.
