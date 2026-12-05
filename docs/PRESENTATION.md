# Two-minute presentation

## 0:00–0:20 — Problem

When I look for a beat, I open a lot of YouTube videos just to find out whether the tempo, key, instruments, and usage terms fit my track. I built everyone producer to put that information and my shortlist in one place.

## 0:20–1:20 — Demo

1. Open Demo Library. Enter Travis Scott, set BPM to 130–145, choose F# minor and Synth, then click Find Beats. Say that the library uses fictional tracks so anyone can run the demo without a key.
2. Open AFTER HOURS. Show the tempo, key and creator-terms example. Bookmark it and find it again under Favorites.
3. If time permits, open the deployed site and enter: “I want a late-night guitar beat with room for a quiet verse and a sung hook.” Show the editable search direction or a previously verified screenshot if the provider is slow.

## 1:20–1:40 — Outside feedback

A friend tried the app and said it worked well overall, but some responses felt slow. I logged that feedback and kept the current model for this release. I want to measure which requests are slow before switching models. [Issue #9](https://github.com/ChangChi23/everyone-producer/issues/9) · [Response](https://github.com/ChangChi23/everyone-producer/issues/9#issuecomment-7429246330).

Personal trial note for demo Q&A. When I clicked Find Beats in a narrow window, I could not see the result. The app now scrolls to the results, and I confirmed it worked on the same search. [Issue #7](https://github.com/ChangChi23/everyone-producer/issues/7) · [Fix PR #6](https://github.com/ChangChi23/everyone-producer/pull/6).

## 1:40–2:00 — Tradeoff and next step

Demo Library runs without credentials, while creative planning and clip analysis can require waiting for an AI response. Next I would time those workflows separately and compare compatible models on both speed and output quality.

If asked how it works, the server converts the idea into search terms through the configured model. The browser applies the filters to video metadata. Gemini clip analysis is a separate optional step for a selected public video.
