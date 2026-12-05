# Two-minute presentation

## 0:00–0:20 — Problem

When I look for a beat, I open a lot of YouTube videos just to find out whether the tempo, key, instruments, and usage terms fit my track. I built everyone producer to put that information and my shortlist in one place.

## 0:20–1:20 — Demo

1. Open Demo Library. Enter Travis Scott, set BPM to 130–145, choose F# minor and Synth, then click Find Beats. Say that the library uses fictional tracks so anyone can run the demo without a key.
2. Open AFTER HOURS. Show the tempo, key and creator-terms example. Bookmark it and find it again under Favorites.
3. If time permits, open the deployed site and enter: “I want a late-night guitar beat with room for a quiet verse and a sung hook.” Show the editable search direction or a previously verified screenshot if the provider is slow.

## 1:20–1:40 — Outside feedback

Fill this section after a real person tries the README workflow. Say what they attempted, what they found, and what you changed or why you decided against changing it. Link the actual feedback issue and the response or fixing PR in the presentation notes.

Personal trial note for demo Q&A. When I clicked Find Beats in a narrow window, I could not see the result. The app now scrolls to the results, and I confirmed it worked on the same search. [Issue #7](https://github.com/ChangChi23/everyone-producer/issues/7) · [Fix PR #6](https://github.com/ChangChi23/everyone-producer/pull/6).

## 1:40–2:00 — Tradeoff and next step

The filters use information creators publish with their videos. A missing key or BPM stays unknown. Next I would show which search condition excluded a result so artists can relax a filter without guessing.

If asked how it works, the server converts the idea into search terms through the configured model. The browser applies the filters to video metadata. Gemini clip analysis is a separate optional step for a selected public video.
