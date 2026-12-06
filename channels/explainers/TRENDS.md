# AI trend monitor

`pipeline/ai_trends.py` (Python standard library only) collects the last 36 h of AI news and ranks it into stories with a
suggested video angle → `research/trends/<YYYY-MM-DD>.md` + `.json`.

Sources: Hacker News · Reddit (r/LocalLLaMA, r/OpenAI, r/ClaudeAI, r/singularity, r/artificial, r/ChatGPT, r/MachineLearning,
r/StableDiffusion, r/AI_Agents) · Google News (8 AI queries) · GitHub (new AI repos, ≥80 stars in a week) · Hugging Face
trending models · arXiv cs.AI/cs.CL · official feeds (OpenAI, Anthropic, Google AI, DeepMind, Hugging Face, NVIDIA, The Verge AI,
TechCrunch AI). A source that fails is skipped and named at the top of the report.

Score = engagement (points, upvotes, comments, stars) × how many different sources carry the story × freshness.
Angles: comparison · launch · agents · open models · pricing · news story · explainer.

## Run
- WSL: `python3 pipeline/ai_trends.py` (or `--hours 72 --top 25`).
- Every morning automatically: Windows Task Scheduler → "Create Basic Task" → Daily 07:30 → Start a program →
  `C:\Users\Vivek Sai\Downloads\YouTube\pipeline\ai_trends.bat`.
- Not covered: X/Twitter (no free API) and YouTube itself. Those come from a Claude run (web search + NexLev) when we pick the
  day's topic: "read today's trends report, check X and YouTube for the top 3, pick one and write the Short".

## Known gaps (2026-12-06 test run in the cloud)
Reddit refused the cloud (fine from a home connection); DeepMind's feed URL did not parse; arXiv returned 0 in 36 h windows
(the script widens it to 48 h). The first report is research/trends/2026-12-06.md.
