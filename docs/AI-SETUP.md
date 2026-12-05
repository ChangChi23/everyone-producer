# Connect the creative assistant

The Demo Library can be used without any credentials. Gemini planning and listening have been exercised with real credentials. Live YouTube in-app search needs a YouTube Data API key. Do not paste credentials into GitHub, browser code, issue reports or chat messages.

## Gemini and YouTube setup

1. Obtain a Gemini API key from Google AI Studio for your own project. Check model access, region availability, current terms and quota in that account. Current official reference: https://aistudio.google.com/docs/api-key
2. Enable YouTube Data API v3 in your Google Cloud project and create a suitably restricted API key for search. Reference: https://developers.google.com/youtube/v3/getting-started
3. Run `cp .env.example .dev.vars` in this directory. Edit `.dev.vars` locally and replace the two placeholders. This file is ignored by Git.
4. For Gemini planning, keep the default `MODEL_URL`. Set `GEMINI_MODEL` to an available model supporting YouTube URL input and structured output (default `gemini-3.8-flash`).
5. Restart `npm run dev -- --host 127.0.0.1 --port 5173`. Connection badges show whether keys are configured; this does not prove a provider has accepted a key.
6. Test a short text idea first. Then test a public beat you can independently listen to, with a 30-second clip. Compare every claimed observation against the original player.

A Gemini key alone enables a pasted public YouTube URL to be analyzed. The separate YouTube key is only necessary to discover/search videos through the app.

## No-key planning with Ollama or llmman

Start a model you already have installed and select its exact name in `MODEL_NAME`. For example, after starting Ollama and running `ollama pull gemma4`, edit the ignored `.dev.vars`:

```dotenv
MODEL_URL=http://127.0.0.1:11434/api/chat
MODEL_NAME=gemma4
```

For llmman, start `llmman serve` and use `http://127.0.0.1:17434/api/chat` with the installed model's exact identifier. Restart the app after editing the file. Both providers handle creative briefs and search suggestions. Direct YouTube clip analysis still uses Gemini when `GEMINI_API_KEY` is configured. External YouTube links, playback and bookmarks remain available when planning is keyless.

You can also use a compatible `/v1/chat/completions` endpoint with `MODEL_URL` and `MODEL_NAME`. For a hosted HTTPS endpoint that requires bearer authentication, set `MODEL_API_KEY` separately. A server must match the documented path and return model-generated JSON matching the brief schema.

References: [Ollama chat API](https://docs.ollama.com/api/chat) and [llmman serve documentation](https://github.com/llmmanorg/llmman#serve).

## Hosted setup

Use the existing Site's secret runtime environment variables: `GEMINI_API_KEY` and `YOUTUBE_API_KEY`. Set non-secret `GEMINI_MODEL`/`MODEL_URL` only if changing defaults. Deploy a new saved version after changing runtime variables. Do not put values in `.openai/hosting.json`. Keep the existing owner-private audience.

## What happens to audio

The application sends a YouTube URL and chosen interval to Google's documented video-understanding API. It does not retrieve the media URL, extract an audio track, download a file, record playback, or rehost content. Google processes the video input. Visible playback uses YouTube's iframe. Only public videos are supported by the documented URL feature; unavailable/restricted videos may fail.

## Reliability and cost controls

One button press requests one model call. Analysis windows are 30/60/90 seconds with a 90-second HTTP timeout. All history/input/output sizes are bounded. A model can still give an incorrect auditory interpretation; confidence labels are the model's self-assessment, not validated probabilities. Never infer license terms from listening. Calls may consume provider quota or incur charges; stopping the local wait cannot undo a request already accepted by the provider.

Provider-side `store:false` is set to avoid stored conversation resources. It is not a promise of zero processing or logging under all provider policies.
