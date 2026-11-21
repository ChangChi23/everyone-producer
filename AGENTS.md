# Agent instructions

- Product name is `everyone producer`. Mission: give independent musicians a producer-like discovery experience.
- Keep the MVP small: one discovery screen, YouTube as the only live source, explicit fictional demo data.
- Use TypeScript, React/Vinext and the existing Sites build integration. Keep API calls and keys on the server.
- Never commit secrets, .env, .dev.vars, node_modules, generated build output or credentials. .env.example contains placeholders only.
- Do not fabricate YouTube results, licensing rights, user-test feedback, PRs or validation evidence.
- Preserve unknown metadata. FREE in a title is not commercial permission. Show the original evidence and source.
- Do not download or rehost YouTube audio. Use official API metadata and embedded playback/original links.
- Black/red cyberpunk visuals; readable body text, sufficient contrast, keyboard focus, responsive layouts and reduced-motion support.
- User expanded the scope: implement natural-language planning plus public YouTube clip analysis via Google Gemini official URL input. Keep structured filters as an optional refinement. MODEL_URL and GEMINI_MODEL must be configurable and documented; never send keys to a client-provided endpoint. Do not claim to hear audio from metadata, and never analyze fictional demo tracks.
- Test extraction, licensing conflicts, filtering, and meaningful error cases. Run typecheck and production build after functional edits.
- For academic GitHub work, create a branch and PR rather than directly committing features to main. Sites publishing infrastructure may keep its separate source history; do not misrepresent that as a reviewed academic PR.
- Record actual tests and limitations in docs/TESTING.md. Leave outside-user feedback pending until it is real.
