# Verification record — 2026-11-20

## Passed

- `npm test`: 8 tests covering BPM/key/instrument extraction, missing metadata, conditional commercial evidence, conflicting statements, negated free claims, explicit both-use claims, key normalization, and combined filtering.
- `npm run typecheck`: no TypeScript errors.
- Production build through the Sites build helper: completed successfully, including `/` and `/api/search`.
- Local page returned HTTP 200.
- Browser: artist Travis Scott + BPM 130–145 + key F# minor + Synth returned exactly AFTER HOURS.
- Browser: saved AFTER HOURS, added tag `练习`, reloaded, and verified the favorite and tag were restored. Searching for an unrelated tag produced zero results.
- Browser: YouTube mode with Drake and no configured key displayed the explicit missing-key message rather than fake results.
- Browser: detail dialog displayed fictional-data notice and original license evidence; close control worked.
- Responsive DOM checks: actual viewport widths 390, 960 and 1440 matched document scroll width; card grids had 1, 2 and 3 columns respectively. Default-width screenshot visually inspected. The browser viewport override produced cropped screenshots at wider sizes, so wide-layout verification relies on DOM geometry plus the visible rendered section, not a complete wide screenshot.

- Fixed an observed hydration warning by rounding decorative waveform heights consistently to two decimal places.

## Not yet verified / still required

- Live end-to-end YouTube search and playback with a real user-provided API key. The code path is implemented but no key has been supplied.
- Google API quota-exhaustion/network-failure behavior against the real service.
- A fresh-clone run on another person's computer (a separate clean clone on the development computer passed on December 2; see below).
- Outside-human feedback, GitHub issue, and the corresponding PR or reasoned response. Agent browser QA does not replace the assignment's outside tester.
- Complete keyboard/screen-reader accessibility audit (semantic controls, native dialogs and visible focus styles are implemented).

## Manual tester script

1. Follow README setup from a clean clone.
2. Use the documented demo filter example and verify one result.
3. Try a combination with no results, then reset.
4. Open a result and explain what its usage label means by reading the evidence.
5. Save a result, add a personal tag, reload, and search for that tag.
6. If a real key is configured, switch to YouTube and try an artist you know. Confirm results link to the same YouTube videos and inspect missing metadata.
7. Record what confused you or did not work in an actual GitHub issue. Include expected and observed behavior; do not include keys.

## Creative conversation and YouTube URL analysis update

Implemented and tested 2026-11-20:

- Core test suite expanded to 19 tests. New tests mock the provider HTTP response; they do NOT establish that Gemini has actually heard any music.
- Mocked service tests verify the official Gemini endpoint, canonical YouTube URL, bounded clip processing, JSON schema validation, current conversation feedback, exclusion of thought/internal steps, key secrecy, missing-key behavior, rejected URLs, rejected timestamp claims, audio-unavailable behavior, quota errors and oversized/cross-origin input rejection.
- TypeScript validation passes after adding the environment bindings.
- Browser: unconfigured service badges; creative input submits to a clear missing-Gemini-key message.
- Browser: the explicitly labeled preset demo produces a brief and searches the demo collection for one Drake match.
- Browser: non-YouTube URL is rejected; a public URL from Google's documentation embeds the correct official YouTube player. Analysis with no key returns a clear setup message and produces no invented listening observations.
- Browser: switching between conversation and listening retains edited listening inputs; hidden mode contains zero iframes, preventing hidden background playback.
- Browser: default 505px layout has no horizontal overflow; new UI visually inspected and screenshot saved at `docs/creative-studio.jpg`. Browser console reported no errors in the final inspected state.
- Real Gemini planning, public-video ingestion, audio quality, response latency, model availability, real error conditions and billable usage remain UNVERIFIED because no credentials have been supplied. No real music was analyzed during these checks. Both key configuration badges describe setup presence, not provider validation.

## Checkpoint preparation — 2026-12-02

Verified from a new independent local clone of commit `d0aa0a4` (same source pushed to the GitHub checkpoint branch), without node_modules, local keys or checkout-local runtime settings:

- `npm ci`: installed 688 packages successfully.
- `npm test`: all 19 tests passed.
- `npm run typecheck`: passed.
- `npm run build`: completed all five build stages and emitted the page and API routes.
- `npm run dev -- --host 127.0.0.1 --port 5173`: started successfully; home returned 200 and contained the product name and creative workspace.
- `npm start`: built Worker preview started at port 8787; home returned 200.
- Both servers returned 200 from `/api/producer/status`, with both credential flags false.
- Both servers returned 503 plus an explicit GEMINI_API_KEY setup message for a valid creative-plan request without a key. No fabricated model answer appeared.
- Checked tracked files for common credential patterns and verified no real .env/.dev.vars files were tracked; no matches were found. Pattern scanning is not a guarantee against every kind of secret.

This is a clean-clone reproducibility check, not an outside-human test. Live provider verification, genuine outside feedback and Blackboard submission remain pending. Only documentation changed after this check; application code and dependency inputs are unchanged.

## Final workflow check — 2026-12-04

- All 20 tests, TypeScript validation and the production build passed.
- Browser check: switching to YouTube and searching `Chill Guitar` with no search key showed the setup message, a YouTube link carrying `Chill Guitar type beat`, and a direct route to the listening workspace.
- The listening workspace accepted the public [Mellow beat video](https://www.youtube.com/watch?v=mR3mtS1NMoI) and initialized YouTube's embedded player. Requesting a 30-second analysis without a Gemini key displayed the configuration error.
- A regression test requires a timestamped observation before a response can qualify as a listening analysis.
- Hosted and local keys were missing at the time of the check. True in-app search results and model analysis remain to be verified with API credentials. No outside-user feedback has been recorded in this update.

## Editable search and link bookmarks — 2026-12-04

- The prior local live check with Gemini 3.8 Flash returned two real search directions and a 30-second analysis of a public beat with four timestamped observations and three suggestions. Gemini 4 Hydrogen returned a service-capacity error during that check.
- The browser verified that the preset brief opens editable search wording without credentials. Editing a query containing an ampersand updated the encoded YouTube link, and restoring the suggestion reset the link text and URL.
- Saved a real YouTube video under a custom name, reloaded the page, and reopened the same canonical video from Favorites. The saved link retained unknown metadata and licensing status.
- All 20 automated tests, type checking and the production build passed. In-app YouTube search still needs a YouTube Data API key for live verification.

## Submission verification — 2026-12-04

Checked the HW6 release changes in a new local clone without real keys:

- `npm ci` passed in the fresh clone. All 25 tests, `npm run typecheck`, and `npm run build` passed with the final changes. Tests cover the Ollama-style and hosted text protocols, credential separation, redirect rejection, and independent Gemini clip analysis.
- A temporary loopback fixture implementing the Ollama-style chat protocol received the application's HTTP request and returned a validated plan. No API key was sent. This verifies the adapter and runtime with a fixture.
- The dev server returned HTTP 200 for the homepage and status endpoint. All three setup indicators were false. A valid plan request without model credentials returned HTTP 503 with a Gemini setup message.
- In the browser, Travis Scott, 130–145 BPM, F# minor, and Synth returned only AFTER HOURS. The card displayed 140 BPM and the demo's noncommercial-use label. The saved track and its `HW6 practice` tag survived reloading, and searching Favorites by the tag returned that track. [Screenshot](hw6-working-demo.jpg).
- The Podman image built successfully. The application demo itself requires no API keys.

The live Gemini result above used a separately configured key. Live YouTube Data API search remains unverified. The outside trial is recorded below.

## Search feedback regression — 2026-12-04

- Reproduced the project owner's report at a narrow width. The search found one result, but focus stayed on Find Beats and the result card was below the button.
- In a 480 × 625 production preview, the same Travis Scott / 130–145 BPM / F# minor / Synth search, with BPM and key required, focused the results heading and brought the AFTER HOURS card into view. Enter submitted the same search. A Flute filter showed the no-results state.
- Reversed BPM bounds and a missing artist in YouTube mode showed inline form alerts. A valid YouTube query without an API key moved to the results area and displayed a direct YouTube search link.
- All 25 automated tests, TypeScript validation, and the production build passed.

## Project owner feedback — 2026-12-04

- **Search results were easy to miss.** The owner reported that Find Beats appeared to do nothing. The app now brings the results into view after a valid search. The owner tried the deployed fix and confirmed it worked. [Issue #7](https://github.com/ChangChi23/everyone-producer/issues/7) · [Fix PR #6](https://github.com/ChangChi23/everyone-producer/pull/6).
- **Gemini setup blocked the creative assistant.** The owner shared the setup message after trying a Travis Scott style prompt. The no-key Demo Library remains available for the assignment. After configuring the private demo's server, the deployed app returned search directions for a test prompt and timestamped observations for a public 30-second clip. [Setup instructions](AI-SETUP.md).
- **Use English throughout the site.** The owner requested English after seeing Chinese interface copy. The interface and generated response instructions were updated. [Localization PR #4](https://github.com/ChangChi23/everyone-producer/pull/4).

## Outside tester feedback — 2026-12-04

- A friend tried the app, liked it overall, and found the response time a little slow. The owner relayed that feedback. The report was qualitative.
- The response records the decision to keep the current model for this release and measure creative planning and clip analysis separately before comparing models. [Issue #9](https://github.com/ChangChi23/everyone-producer/issues/9) · [Response](https://github.com/ChangChi23/everyone-producer/issues/9#issuecomment-7429246330).
- The hosted demo is active with owner-only access and runs independently of the local development server. Reviewers can run the public repository locally and try Demo Library without credentials.
