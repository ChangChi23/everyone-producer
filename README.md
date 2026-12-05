# everyone producer

Independent musicians waste time opening YouTube beats one by one to check whether they fit their idea. The smallest version is a one-screen workspace that helps them find and evaluate a beat for a song idea. Users can describe the idea, search candidates, inspect creator-stated metadata, and optionally request model-generated listening suggestions.

A creative workspace for independent artists.

## Current status

The offline demo works without credentials. Real Gemini planning and clip analysis have been verified with private server credentials. Live in-app YouTube search still requires a YouTube Data API key for verification. Demo data and canned creative briefs are explicitly labeled. Tests with mocked provider responses do not prove music-analysis quality.

## Implemented features (live credentials still required)

- Natural-language creative brief, follow-up refinement, and up to two alternative search queries.
- Public YouTube URL analysis through Gemini; select a 30/60/90-second clip, inspect timestamped observations, fit explanations and tentative creative suggestions. The application does not download, separate or store video/audio.
- Black/red responsive interface with readable English text and keyboard-accessible controls.
- YouTube Data API search and video-detail retrieval through a server-only route.
- Title/description extraction for BPM, key, instrument, and conservative license categorization, with original evidence.
- Filtering, BPM sorting, YouTube embedded playback, browser-local favorites and searchable personal tags.
- Explicit fictional demo collection for use without an API key. Demo tracks have no audio and are never presented as real results.

## Prerequisites

Node.js 22.13+ (a recent Node 22 release is recommended), npm, and a browser. For live search: a Google Cloud project with YouTube Data API v3 enabled and a restricted API key. No API key is needed for demo mode. Conversational planning works with Gemini, llmman, or Ollama. Public-video analysis uses Gemini.

## Run locally without a container

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Open http://127.0.0.1:5173. If dependencies need repair, the bundled installer is `npm run install:ci`.

For optional live features, copy the example configuration and follow [model setup](docs/AI-SETUP.md):

```sh
cp .env.example .dev.vars
```

Restart the development server. Do not commit `.dev.vars` or paste real keys into source files. The backend reads `YOUTUBE_API_KEY` from the Cloudflare Worker environment. On Sites hosting, configure this as a secret runtime environment variable and deploy again. The key is never sent to the browser.

## Build and production preview

```sh
npm run build
npm start
```

Use the local URL printed by Wrangler.

## Run with a container

From the repository root, with Podman running:

```sh
podman build -t localhost/everyone-producer:latest -f Containerfile .
podman run --rm -p 127.0.0.1:8787:8787 localhost/everyone-producer:latest
```

Open http://127.0.0.1:8787. This starts Demo Library mode without credentials. For local Ollama or llmman, use the native setup below so the app can reach the model on your machine.

## Example

In **Demo Library**, enter `Travis Scott`, set BPM to `130`–`145`, select `F# minor` and `Synth`, then click **Find Beats**. The fictional `AFTER HOURS` card is the only match. Open it to inspect the example licensing text, save it, and use **Favorites** to add a tag such as `practice`.

For real data, switch to **YouTube**, enter a reference artist/type, and search. The backend retrieves at most 50 candidates per request, reads their full descriptions, then the client applies metadata filters. A narrow filter can produce zero results even when other matching videos exist elsewhere on YouTube. Only press search to issue a request. When the in-app search is unavailable or returns no matches, open the same query on YouTube and paste a chosen video URL back into the listening workspace. The in-app filters do not apply to external results.

## Settings and limitations

| Setting | Default | Purpose |
| --- | --- | --- |
| `YOUTUBE_API_KEY` | unset | Server-only YouTube search credential |
| `GEMINI_API_KEY` | unset | Server-only Gemini credential for planning and video analysis |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Model supporting public YouTube video inputs and structured output; verify availability in your account |
| `MODEL_URL` | `https://generativelanguage.googleapis.com/v1beta/interactions` | Planning endpoint. Accepts Gemini Interactions, Ollama-style `/api/chat`, or a compatible `/chat/completions` address |
| `MODEL_NAME` | unset | Model name on the optional text endpoint |
| `MODEL_API_KEY` | unset | Optional bearer key for a separately configured HTTPS text endpoint |
| Source | Demo | Fictional, labeled sample collection |
| Filters | Unrestricted | Artist/type, 30–300 BPM input range, key, instrument, license, complete metadata |
| Storage | Current browser | Favorites and personal tags in localStorage; no accounts or cross-device sync |

The tool does not download audio, provide precise audio-derived pitch/tempo measurements, guarantee suitability, or grant music rights. Gemini can provide tentative listening observations for the requested clip; these never overwrite creator-stated metadata or usage terms. Instrument labels are textual matches. Key spellings are normalized, but enharmonic equivalents are not yet merged. BPM filtering uses the stated number, without half/double-time conversion. License labels reflect detectable English statements; unsupported wording, ambiguous claims, and missing data can remain unknown. A `[FREE]` title alone is never treated as commercial permission. Read the original description and linked producer terms before releasing music.

YouTube API key errors, exhausted quota, timeouts, unavailable videos, and missing metadata have explicit UI states. Embedded playback may be unavailable for individual videos; use the original YouTube link. UI fonts fall back to system sans-serif if Google Fonts cannot load.

## Verify

```sh
npm test
npm run typecheck
npm run build
```

See `docs/TESTING.md` for manual scenarios and verification limits. Core code: `components/producer-studio.tsx` (creative workspace), `lib/producer-service.ts` (model prompts), `lib/gemini.ts` (official Gemini HTTP client), `lib/producer-contract.ts` (validation), `app/page.tsx` (UI), `app/globals.css` (design), `app/api/search/route.ts` (server API), `lib/beats.ts` (extraction and filtering).

## HW6 submission workflow

Submission repository: https://github.com/ChangChi23/everyone-producer

Each Blackboard checkpoint requires this repository URL, not just the hosted website. Keep new work on branches and review pull requests before merging into `main`. The initial three commits were created during Sites development; they were not reviewed academic PRs. The checkpoint preparation is a subsequent, genuine branch/PR. Blackboard submission and outside-tester evidence are still separate required actions.

1. Submit repository URL plus README, SPEC and AGENTS at checkpoints 1–2 (Dec 2, before class).
2. At checkpoint 1, record the actual coding agent and model shown in your app and one planning prompt. See `docs/PLANNING.md`.
3. Follow this README from a fresh clone, then have another person use it. Record their actual feedback in a GitHub issue and fix it in a PR, or explain why no change is appropriate (Dec 4).
4. Capture a real screenshot/recording and prepare the 2-minute presentation (Dec 9). See `docs/PRESENTATION.md`.

## Creative conversation and direct URL analysis

See `docs/AI-SETUP.md` for credential setup and verification. In the creative workspace:

1. Describe a song idea in **Develop an Idea**, click **Develop My Idea**, review the interpretation, edit the search wording and choose a search direction. Follow-up text revises the current brief. Up to eight bounded messages are submitted; the interface keeps recent context in page memory, not an account history.
2. **Try the demo** uses one clearly labeled, prewritten example. It is not a fallback pretending to understand arbitrary text.
3. Choose **Analyze Beat** on a real search result, or paste a public YouTube URL in **Listen & Analyze**. You can play and bookmark a pasted link without credentials. Requesting AI analysis requires a Gemini key.
4. Enter your creative goal and select an interval. Click **Analyze This Clip**. Only this explicit action requests model analysis. No background mass analysis or hidden autoplay occurs.
5. Compare timestamps and suggestions against the visible YouTube player. Unavailable audio produces no listening conclusions. Client cancellation stops waiting but cannot guarantee provider billing cancellation.

Planning sends your creative text to the configured text provider. Clip analysis sends your brief and the canonical public YouTube URL to Gemini. `store:false` disables stored Interactions history; Google's API terms still govern processing. The app never fetches media files, extracts audio, downloads videos, or uploads private files. Restrict this prototype to owner-private access while using your own API quotas. Before wider publication, add account-level quotas and review service terms.

Official implementation references verified 2026-11-20:
- https://aistudio.google.com/docs/video-understanding#youtube
- https://aistudio.google.com/docs/video-understanding#clipping-intervals
- https://aistudio.google.com/docs/structured-output
- https://aistudio.google.com/docs/interactions-overview

YouTube URL ingestion is a preview feature and may fail for particular videos or accounts. Model outputs are not calibrated measurements. The documented Gemini clip check used a public guitar beat. Listening observations remain model-generated estimates.
