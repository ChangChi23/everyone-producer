# Planning record

- Coding agent: Codex.
- Model label: Astra, as recalled by the project owner on December 2, 2026 (typed “codex austra”). The precise version was not recorded; do not add an invented version number.
- Product: everyone producer — give independent musicians a producer-like discovery experience.

## Actual prompt from this project's conversation

The following is copied verbatim from the user's planning message:

> 标签化搜索是可以的 但是我想做到 我输入一段话 或者我的想法 就可以做到特别化的搜索 比如会按照推荐去给你推送伴奏 就不止标签这些 而是可以读取rapper的想法

English explanation (translation/summary, not a verbatim original prompt): The user wanted to describe a musical idea in natural language and receive tailored beat-search directions rather than rely only on manual tags. This shaped the creative-brief workflow.

## Decisions and boundaries

- One workspace, YouTube as the live discovery source.
- Structured filters remain available; natural-language planning produces editable search directions.
- Explicitly requested Gemini public-video clip analysis is an additional evaluation step. It does not download audio into the app or verify usage rights.
- Show missing metadata as unknown and show creator-stated license evidence.
- Keep demo data clearly labeled; never invent live results or tester feedback.
- Secrets remain server-side in ignored configuration files or hosted secret variables.
- Use a black/red interface with readable body text.

## Honest state for submission

UI and integration code are implemented. Real YouTube/Gemini calls with credentials, fresh-clone verification, and external-user feedback must be reported based on their actual completion state in TESTING.md. The initial Sites commits were not PR-reviewed; do not imply otherwise.
