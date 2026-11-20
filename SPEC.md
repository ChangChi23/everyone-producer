# MVP specification — everyone producer

## Problem and audience
Independent rappers and musicians often search YouTube by artist/type, then repeatedly open videos to inspect BPM, key and license wording. They should be able to express constraints first.

## One-screen workflow
Choose demo or YouTube → enter artist/type and optional filters → search → compare metadata and creator-stated usage → listen on YouTube → save and label useful results.

## In scope
- Chinese interface, English music terminology, black/red cyberpunk-inspired design, readable typography and responsive layout.
- Artist/type keyword search through YouTube Data API v3; up to 50 candidates per request.
- Server-side metadata extraction from title and full description, preserving unknowns and licensing evidence.
- BPM range, exact normalized key, instrument keyword, license category, and complete-metadata filters.
- Result cards, sorting, embedded playback for live videos, source links and full descriptions.
- Browser-local favorites with user-defined searchable tags.
- Explicit demo fixtures; no invented real tracks, producers or playback.
- Error handling for missing key, malformed input, network/API failure, and empty results.

## Out of scope
Audio downloads, automatic audio analysis, all-platform crawling, exhaustive YouTube search, rights verification, payment, login, cloud favorites, natural-language AI conversation and LLM-generated recommendations. The producer-like conversation experience is the product vision; the MVP implements editable structured preferences first.

## Stack and running
TypeScript + React + Vinext, with a Cloudflare Worker route for YouTube requests. Sites hosting integration is retained. `npm ci && npm run dev -- --host 127.0.0.1 --port 5173`. Optional live credential: `YOUTUBE_API_KEY` in ignored `.dev.vars`; production uses a Sites secret.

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
