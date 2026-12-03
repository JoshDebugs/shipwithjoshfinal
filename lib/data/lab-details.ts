// The long version of each Lab card, shown on /lab/[id]. Written from each project's own
// README, docs and code; the repo linked on the page is the source for every claim here.

export type LabDetail = {
  /** What it is and the platform, a few words: "AI agent · Python". */
  kind: string;
  /** What it is and what it does, two or three sentences. */
  summary: string;
  /** The main problem it solves. */
  problem: string;
  /** Who it's for. */
  audience: string[];
  /** The real pipeline, in order. */
  howItWorks: { step: string; detail: string }[];
  /** What's inside. */
  features: string[];
  /** Figures from the project's own docs. Demo or synthetic results say so in the label. */
  numbers: { value: string; label: string }[];
  /** Where it stands today and what's next. */
  status: string;
};

export const labDetails: Record<string, LabDetail> = {
  "startup-brain": {
    kind: "Multi-agent SaaS license auditor · Python",
    summary:
      "Startup Brain is a multi-agent system that reasons across scattered company data: invoices, Slack threads, GitHub seats and HR rosters. Its first workflow audits SaaS licenses: it flags seats that look unused, checks them against Slack, invoice and GitHub evidence, and drafts cancellation emails that wait in a queue for human approval.",
    problem:
      "Companies keep paying for SaaS seats that have gone idle or still belong to people who left, and the proof is scattered across invoices, chat, code activity and HR records. Finding it means cross-checking all of them. Most AI-for-business demos stop at chatting with a PDF and skip the harder part: acting on the findings safely.",
    audience: [
      "Startups paying for SaaS seats that sit idle or belong to offboarded staff",
      "Teams that want AI-proposed actions held for human approval before anything is sent",
      "Reviewers who need to trace each agent decision back to its evidence",
    ],
    howItWorks: [
      { step: "Seed a synthetic company", detail: "A seeded generator writes an HR roster, per-tool seat lists with last-active dates, invoice PDFs, Slack channel exports and GitHub seats with last-commit dates." },
      { step: "Index unstructured text", detail: "Invoice PDFs are split on paragraph boundaries and Slack messages kept whole, then embedded locally into Chroma. Seat, roster and GitHub data skip the index." },
      { step: "Auditor flags candidates", detail: "One LLM call reviews seat and roster data and returns seats idle 60+ days or held by people no longer on the roster, each with confidence and rationale." },
      { step: "Investigator checks evidence", detail: "For the strongest candidates it retrieves six Slack or invoice chunks and checks GitHub commit recency, then an LLM rules KEEP, DROP or HOLD. Invented citations are discarded." },
      { step: "Communicator drafts emails", detail: "One LLM call drafts a cancellation email per confirmed finding, addressed to the vendor's billing contact. Drafts go to a local queue file, never over the network." },
      { step: "Human review and replay", detail: "A CLI review step records approve, reject or skip per draft in an append-only audit log; nothing is sent. Each run's JSONL trace replays in a web UI." },
    ],
    features: [
      "Three-agent LangGraph pipeline with typed shared state: Auditor, Investigator, Communicator",
      "Findings cite retrieved Slack and invoice chunks by ID; invented citations are dropped",
      "Human approval gate: drafted emails queue to disk and nothing is dispatched",
      "Append-only JSONL trace of every prompt, retrieval, decision and error per run",
      "Single-file FastAPI trace replay UI with pipeline counts and event filters",
      "Seeded synthetic company plus a ground-truth script that needs no API calls",
      "Any OpenRouter model via one environment variable, with retry backoff on rate limits",
    ],
    numbers: [
      { value: "$659.50/mo", label: "ground-truth seat waste in the seeded synthetic 50-person company ($7,914/yr)" },
      { value: "52", label: "unused seats out of 178 in the synthetic dataset, per ground truth" },
      { value: "28.8%", label: "of the synthetic company's $2,287/mo SaaS spend is waste, per ground truth" },
      { value: "25", label: "candidates flagged by the Auditor on synthetic data in a partial demo run" },
    ],
    status:
      "Seeding, indexing and the ground-truth check run offline; live audits run locally with an OpenRouter key. The read-only trace replay demo shows two partial runs, and a complete end-to-end run is still pending. Next: that run, a second workflow, and a Reviewer agent that questions low-confidence KEEP verdicts.",
  },
  "voice-copilot": {
    kind: "Real-time conversation copilot · Android",
    summary:
      "Voice Copilot is a personal Android prototype that listens to a live conversation and suggests what to say next. It records and transcribes speech, labels who is speaking, and keeps a running memory of the talk. Its interface, called Cue, shows one suggestion at a time inside an animated particle orb instead of a transcript.",
    problem:
      "During a live conversation you have to decide what to say next on the spot. Voice Copilot listens along and offers one suggested line or action at a time, timed to the other person's pauses rather than a fixed loop. The screen stays calm, with no running transcript, and its layered memory is designed to keep an hour-long conversation within a bounded token budget.",
    audience: [
      "People in negotiations, such as asking for a raise",
      "Salespeople trying to surface the real objection and close",
      "Job candidates who want strong, concrete interview answers",
      "Anyone facing a hard talk, like giving feedback or offering support",
    ],
    howItWorks: [
      { step: "Capture audio on device", detail: "A foreground service with an ongoing notification records 16 kHz mono audio, writes a WAV file on the phone, and streams roughly 100 ms PCM frames onward." },
      { step: "Stream speech to text", detail: "PCM streams over a WebSocket to Deepgram Nova-2 with diarization, and finals are split into same-speaker runs. With no key, a scripted mock transcriber runs offline." },
      { step: "Label Me and Them", detail: "The first diarized speaker to pass 1.5 seconds of talk time is labeled Me, and that choice sticks for the session; the other person becomes Them." },
      { step: "Build conversation memory", detail: "Every final line is saved to a local Room database. About every 30 seconds an LLM updates a running summary and extracts new facts like names, goals and promises." },
      { step: "Decide the next cue", detail: "When the other person pauses, a debounced, single-flight LLM call reads the summary, facts and recent lines and returns a cue: a label, the line to say, and why." },
      { step: "Show one cue", detail: "Jetpack Compose cross-fades each new cue into a particle orb that grows livelier during a session. Stop ends recording and opens a recap of the cues given." },
    ],
    features: [
      "One cue at a time: a label, the line to say, and a reason",
      "Live Deepgram transcription with speaker diarization and an offline mock fallback",
      "Automatic Me and Them labels; only the other person's lines trigger new cues",
      "Layered memory of recent lines, a running summary and facts, stored in Room",
      "LLM routing: OpenRouter, then Gemini 2.5 Flash, then an offline mock",
      "Seven coaching lenses, such as negotiation, sales and interview, built into the prompt",
      "Recording shows a persistent notification with Stop, and never resumes on its own",
    ],
    numbers: [
      { value: "~1.5s", label: "design target from a pause to a new cue" },
      { value: "7", label: "coaching lenses in the reasoning prompt" },
      { value: "~30s", label: "refresh interval for the running summary and fact store" },
      { value: "~$1-3/hr", label: "rough planning estimate of cloud cost per conversation hour" },
    ],
    status:
      "The roadmap marks phases 1 to 5 done: recording, live transcription, Me/Them labels, memory and live cues. Without API keys, mock providers run the pipeline offline with placeholder output; history, the hardware button and earbud whisper are still stubs. Next: a cue stability layer, then a post-conversation debrief.",
  },
  crashlab: {
    kind: "Statistical research tool · Python, Next.js",
    summary:
      "CrashLab is a statistical research tool that evaluates whether crash-style game outcomes are consistent with an independent, fair random generator. It runs hypothesis tests, distribution fits and provably-fair seed checks over observed or simulated rounds and returns a conservative verdict with confidence intervals. It is an analysis instrument, not a betting aid, and makes no attempt to predict rounds.",
    problem:
      "Judging a crash game's fairness from its outcomes is easy to get wrong: the theoretical mean is infinite, displayed multipliers are floored to two decimals, and a battery of tests occasionally flags something even on fair data. Treating the 1.00x bust rate as the house edge, a common mistake, makes fair games look rigged. CrashLab accounts for all of these and calibrates its tests on a known-fair simulator.",
    audience: [
      "Researchers testing whether crash-game outcomes match a fair random generator",
      "Students and educators exploring the statistics of provably-fair crash games",
      "Observers wanting read-only fairness monitoring of a game they are permitted to watch",
      "Developers extending it with read-only adapters for permitted data sources",
    ],
    howItWorks: [
      { step: "Collect rounds", detail: "Rounds come from a provably-fair simulator, read-only collector adapters polled every 5 seconds by Celery, the REST API, or a browser userscript." },
      { step: "Store and verify seeds", detail: "Rounds are upserted into PostgreSQL, or held in memory for live capture. When seeds are present, each multiplier is re-derived via HMAC-SHA256 and checked against the shown value." },
      { step: "Estimate key quantities", detail: "RTP and hit rates come from survival probabilities with Wilson intervals, never the divergent mean. Fair, log-normal and Pareto fits are compared by AIC." },
      { step: "Test against one null model", detail: "A single fair-game model that accounts for two-decimal flooring drives Kolmogorov-Smirnov, bust-rate, chi-square, runs, Ljung-Box, Monte Carlo streak and rare-event Poisson tests." },
      { step: "Issue a conservative verdict", detail: "Only a result surviving Bonferroni correction across the core tests is called anomalous. A nominal flag, or fewer than 300 rounds, yields inconclusive. Otherwise it is consistent." },
      { step: "Serve reports and dashboard", detail: "FastAPI serves reports over REST and streams rounds over WebSocket, a scheduled Celery job stores report snapshots every 60 seconds, and a Next.js dashboard charts results." },
    ],
    features: [
      "Conservative verdict: consistent, inconclusive or anomalous, Bonferroni-corrected across core tests",
      "Fair-game null model that accounts exactly for two-decimal display flooring",
      "Provably-fair checks: per-round seed re-derivation at ingest, plus on-demand hash-chain verification",
      "Simulator with optional rigging (wrong edge, capped tail, serial dependence) to validate detectors",
      "Read-only browser userscript streams settled multipliers into a live, in-memory session",
      "Predictability audit: tests whether any trained model beats chance on held-out rounds",
      "Dashboard panels for histograms, rolling RTP, streaks, autocorrelation and transition heatmaps",
    ],
    numbers: [
      { value: "≥80%", label: "of materially wrong house edges flagged anomalous, in calibration tests on simulated data" },
      { value: "≥60%", label: "of truncated tails flagged anomalous, in calibration tests on simulated data" },
      { value: "300", label: "rounds needed before a verdict can read consistent rather than inconclusive" },
      { value: "6", label: "Docker Compose services: Postgres, Redis, API, worker, beat, frontend" },
    ],
    status:
      "Runs locally via Docker Compose with a provably-fair simulator feed. A simulated mode and live browser capture both work without a database. Real feeds need a user-written read-only adapter, and Alembic migrations for production are documented but not yet set up.",
  },
  northstar: {
    kind: "Local-first life OS · Next.js web app",
    summary:
      "NorthStar is a single-user, local-first web app that tracks four areas of life: body, mind, people and craft. One capture bar turns a free-text brain-dump into structured, linked events, using rule-based parsing or, with an API key, Claude. It adds a daily briefing, a correlation engine and an advisor that answers from the user's own data.",
    problem:
      "Tracking a whole life usually means separate apps for sleep, diet, mood, habits and people, each with its own forms. Most of these trackers fail in four ways: logging takes too much effort, data sits in silos, advice is generic, and the result is a spreadsheet without insight. NorthStar keeps every area in one store so cross-pillar patterns can surface, with evidence from the user's own history.",
    audience: [
      "One person tracking sleep, mood, habits, people and projects in a single app",
      "People who drop tracking apps because manual logging takes too much effort",
      "Privacy-minded users who want their personal data kept in a local file",
      "Builders juggling side projects who want an honest read on their progress",
    ],
    howItWorks: [
      { step: "Capture a brain-dump", detail: "Type or dictate free text into the capture bar or Cmd/Ctrl+K palette. Daily check-in sliders and habit ticks skip parsing and log directly." },
      { step: "Parse into events", detail: "Claude returns JSON events when an API key is set. Otherwise rule-based detectors scan each clause for sleep, workouts, meals, moods, people, bad habits, projects and goals." },
      { step: "Link and store locally", detail: "Events are tagged to a pillar and linked to people, projects, habits or goals, matched by name or created. Everything is written to one local JSON file." },
      { step: "Roll up daily metrics", detail: "An analytics layer turns the event stream into per-day series (sleep, mood, energy, focus, caffeine, workouts, social contact) plus habit streaks, people stats and project momentum." },
      { step: "Find cross-pillar patterns", detail: "On demand, Pearson correlations test preset pairs like sleep versus next-day focus. Strong ones, plus people, habit and stale-project patterns, become insights with evidence and confidence." },
      { step: "Brief and advise", detail: "Today shows a readiness score, top priorities and a briefing. The advisor answers questions from a digest of the user's data with Claude, or from keyword-matched local stats offline." },
    ],
    features: [
      "Single capture bar, Cmd/Ctrl+K command palette and voice input via browser speech recognition",
      "Runs offline on a rule-based engine, with Claude as an optional upgrade",
      "Zero-dependency force-directed graph of pillars, people, projects, habits, goals and recent events",
      "Insights with evidence and confidence, including reconnect nudges and stale-project flags",
      "Mirror view: Big Five profile from a short quiz or inferred from behavior",
      "Tone slider from gentle coach to brutally honest for Claude briefings and advice",
      "Local JSON storage, one-click full export and a wipe-everything kill switch",
    ],
    numbers: [
      { value: "4", label: "life pillars: body, mind, people and craft" },
      { value: "4", label: "brain functions: capture, briefing, correlations and advisor" },
      { value: "35", label: "days of synthetic sample data in the first-run demo" },
    ],
    status:
      "It runs locally today with all views, a sample-life demo and a fully offline rule-based engine; an Anthropic API key moves parsing, briefings and the advisor to Claude. Next, per the docs: Postgres with pgvector storage, wearable auto-import and a local-model privacy mode.",
  },
  trueframe: {
    kind: "AI headshot web app · Next.js",
    summary:
      "Trueframe is a self-serve web app that turns selfies into professional headshots meant to keep a person's real skin tone, hair texture and features. It trains a private model per user, generates photos across style themes, and regenerates any output that scores below a likeness threshold. Buyers can download every photo and still request a full refund.",
    problem:
      "The top complaint about AI headshot tools is that the results do not look like the customer. A 2024 JAMA study found leading tools' outputs skew heavily white and male. Women with long or textured hair and people with darker skin get the worst likeness. Some tools also void refunds once any image is downloaded or lock buyers into hard-to-cancel weekly renewals.",
    audience: [
      "Women and people of color let down by other AI headshot tools",
      "Professionals refreshing a LinkedIn photo, with styles for healthcare, real estate and tech",
      "Content creators and personal brands needing the same face across many scenes",
    ],
    howItWorks: [
      { step: "Try a free preview", detail: "A visitor uploads one or more selfies and an email address. Two sample headshots are generated with no account or card, and a preview link is emailed." },
      { step: "Sign in and buy credits", detail: "Sign in by email magic link or Google, then buy a pack through Stripe Checkout. A webhook grants credits, where one credit equals one delivered headshot." },
      { step: "Upload selfies and train", detail: "The user uploads at least 4 selfies, 8 to 15 recommended. The app saves a reference face embedding and, in live mode, trains a private Flux LoRA on Replicate." },
      { step: "Choose styles and queue jobs", detail: "The user picks style themes, 20 headshots each by default. The app checks credits and queues one job per style, which a once-a-minute cron worker drains." },
      { step: "Run the likeness gate", detail: "Each headshot's face embedding is scored against the reference by cosine similarity. Misses are regenerated up to 3 times and the best attempt is kept." },
      { step: "Gallery, download, refund", detail: "Headshots appear in a gallery grouped by style with likeness scores, and an email says they are ready. A dashboard button refunds the order via Stripe, even after downloads." },
    ],
    features: [
      "Likeness gate that scores every headshot and regenerates ones below the threshold",
      "Prompts and negative prompts that guard against skin lightening and altered features",
      "Free preview of two sample headshots with email capture, no account or card",
      "Eight style themes, including corporate, healthcare, real estate and tech",
      "Three one-time packs from $19 to $59, plus a $9 monthly Refresh plan",
      "Self-serve refund from the dashboard that stays available after downloads",
      "Each integration falls back to a local mock when its keys are missing",
    ],
    numbers: [
      { value: "8", label: "style themes, each rotating three backgrounds" },
      { value: "0.62", label: "starting likeness threshold (cosine similarity), to be tuned on real outputs" },
      { value: "3", label: "regeneration retries per headshot before the best attempt is kept" },
      { value: "$0.10 to $0.50", label: "target compute cost per shoot on Flux" },
    ],
    status:
      "The full flow runs today in demo mode: mocked AI with placeholder images, simulated checkout, local storage and emails printed to the console. Going live needs hosted Postgres plus Replicate, Stripe, S3 or R2 and Resend keys, then verifying model inputs and tuning the likeness threshold on real outputs.",
  },
  memo: {
    kind: "AI daily story app · iOS (SwiftUI)",
    summary:
      "Memo is a native SwiftUI iPhone app that quietly keeps the small moments of an ordinary day and turns them into a short, auto-advancing story of that day. It gathers photos, music, places, motion and weather, then an LLM weaves them into chapters in a voice the user picks. It is an emotional keepsake, not a productivity app.",
    problem:
      "While you're busy living, the small moments of an ordinary day slip by: a song you replayed, the long way home, a photo you almost forgot. None of it feels important at the time, which is why it is worth remembering. Memo keeps those moments quietly and hands them back as a story about what the day meant, not stats or streaks.",
    audience: [
      "People who want the small moments of ordinary days kept for them",
      "Anyone who'd rather get a story about their day than stats or streaks",
      "People who enjoy a playful, warm, Gen-Z voice and a bold cartoon look",
    ],
    howItWorks: [
      { step: "Sign in and onboard", detail: "Google sign-in, then an emotional first run where the user picks a storytelling voice and is asked, one screen each, for Photos, Music, Location, Motion and notifications." },
      { step: "Gather the day's signals", detail: "The story engine reads only granted sources: the day's photos, recently played Apple Music, steps and distance, current place and weather. It saves them and merges in stored data." },
      { step: "Read the photos", detail: "Up to four down-scaled photos go to a vision model that returns setting, activities, emotions and atmosphere, describing people generically instead of naming them." },
      { step: "Weave the story", detail: "An LLM via OpenRouter writes structured JSON in the chosen voice: title, mood and 3 to 5 chapters. An offline storyteller takes over without a key or network." },
      { step: "Save and notify", detail: "The story is mapped into chapters, numbered as an episode, embedded for search and saved. The Today card moves from collecting to weaving to ready, and a notification fires." },
      { step: "Play and revisit", detail: "A full-screen player auto-advances through each chapter, with tap to skip and hold to pause. Past days live on as episodes, searchable in plain language." },
    ],
    features: [
      "Auto-advancing story player with tap to skip, tap back and hold to pause",
      "Pick a storytelling voice: Dreamer, Hype, Quiet or Nostalgic, changeable from Profile",
      "Onboarding that frames each permission as a piece of the story",
      "Today card that follows the day: collecting, weaving, ready, watched",
      "Each day becomes a numbered episode with its own title, mood and color",
      "Natural-language search like \"every sunset\", blending embeddings with keyword matching",
      "AI \"Memo noticed\" observations and an evolving portrait on the You page",
    ],
    numbers: [
      { value: "4", label: "storytelling voices: Dreamer, Hype, Quiet and Nostalgic" },
      { value: "3 to 5", label: "chapters in each day's story" },
      { value: "4", label: "photos per day at most, down-scaled for the vision model" },
      { value: "iOS 17+", label: "deployment target" },
    ],
    status:
      "Runs on local mocks with no keys: demo sign-in, onboarding, seeded content, an offline storyteller and on-device search. Real Firebase and OpenRouter adapters switch on once configured. Going live needs Firebase and Google Sign-In packages, a Firebase project, an OpenRouter key or server proxy, and MusicKit and WeatherKit capabilities.",
  },
  algoforge: {
    kind: "DSA learning web app · Next.js",
    summary:
      "AlgoForge is a browser-based DSA learning platform built around a 30-day, pattern-first roadmap toward a LeetCode rating of about 1600. It combines lessons, step-through algorithm simulators, a problem bank with in-browser test runs, spaced review, contests, mock interviews and an offline Socratic tutor. Progress is saved in the browser, so no backend is needed.",
    problem:
      "Interview prep for data structures and algorithms gets spread across YouTube, scattered notes, random articles, LeetCode Explore, NeetCode, Striver A2Z and Blind 75. AlgoForge pulls that into one daily plan, so a learner knows what to study and why, which problems to solve, where they are weak, and which pattern each problem uses.",
    audience: [
      "Beginner and intermediate coders aiming for a LeetCode rating around 1600",
      "Candidates preparing for coding interviews and company online assessments",
      "Returning engineers who knew DSA once and are interviewing again soon",
    ],
    howItWorks: [
      { step: "Calibrate on first run", detail: "A short onboarding asks for experience level and four pattern questions, then picks the starting roadmap day and shows an estimated starting rating." },
      { step: "Follow today's mission", detail: "The dashboard shows the current roadmap day: its theme, lessons to read, problems to solve, a daily challenge, and any contest checkpoint." },
      { step: "Learn the concept", detail: "Each topic lesson pairs mental models and an embedded simulator with pattern cards, practice problems, flashcards and a quiz. Simulators highlight the active code line at each step." },
      { step: "Solve with hints and tests", detail: "Problem pages unlock hints one at a time and show brute force to optimal solutions. On 95 problems, Python or JavaScript runs against test cases in the browser." },
      { step: "Ask the tutor when stuck", detail: "The offline tutor matches keywords in the learner's message, then replies with an escalating hint, a brute versus optimal comparison, or a guiding question, never the full answer." },
      { step: "Review and track progress", detail: "Solves schedule spaced reviews at 1, 3, 7, 14 and 30 days, then SM-2. XP, streaks, badges, mastery and an estimated rating update from local progress." },
    ],
    features: [
      "30-day roadmap in five phases, each ending in a timed contest checkpoint",
      "Problems with progressive hints, brute force to optimal solutions, edge cases and company tags",
      "In-browser test runner for Python (Pyodide) and JavaScript on 95 problems",
      "Step-through simulators with scrubbing, speed control, highlighted code lines and live variables",
      "Pattern library with keyword triggers and templates, plus a pattern-naming trainer game",
      "Offline Socratic tutor that escalates hints and will not hand over full solutions",
      "Spaced review, flashcards, timed contests, no-hint mock interviews, XP, streaks and badges",
    ],
    numbers: [
      { value: "30", label: "days in the roadmap, across five phases" },
      { value: "134", label: "problems in the problem bank" },
      { value: "20", label: "interactive algorithm simulators" },
      { value: "31", label: "patterns in the pattern library" },
    ],
    status:
      "Runs fully client-side: progress lives in localStorage, nothing needs a backend or API keys, and the tutor works offline as a rule-based engine. Per the docs, next is optional server sync (a Prisma and PostgreSQL schema with Clerk user IDs is scaffolded) and connecting the tutor to a real LLM.",
  },
  "after-hours": {
    kind: "AI event agent · Python, Next.js",
    summary:
      "After Hours is a locally hosted AI agent that gathers social events across Indian cities: parties, raves, startup and networking events, fitness gatherings and more. It scrapes seven public listing sites, uses Claude Haiku 4.5 to give each event a category and a hotness score, merges cross-site duplicates, and serves a filterable feed with a tool-using chat agent.",
    problem:
      "Events in Indian cities are spread across many listing sites, each with its own format, and the same event can appear on several of them. After Hours pulls them into one deduplicated feed, ranked by an estimate of how in-demand each event is. Most ticketing platforms also don't show RSVP counts, so it reads real counts where Lu.ma exposes them.",
    audience: [
      "People in Indian cities deciding what to do tonight or this weekend",
      "Nightlife, music and comedy fans tracking parties, raves and gigs",
      "Founders and professionals looking for startup and networking events",
      "Individuals running it locally for personal use",
    ],
    howItWorks: [
      { step: "Scrape seven sites", detail: "On refresh (button, CLI or cron), scrapers pull each city's listings, mostly from schema.org JSON-LD, using headless Chromium for JavaScript-rendered pages." },
      { step: "Store and fingerprint", detail: "Each listing is saved to SQLite with a fingerprint of normalized title, city and date, so one event listed on several sites can be merged." },
      { step: "Read Lu.ma RSVPs", detail: "The agent fetches Lu.ma event pages that lack a count and reads the real guest count. Lu.ma is the only source here that exposes RSVPs." },
      { step: "Enrich with Claude Haiku", detail: "Claude Haiku 4.5, via OpenRouter or Anthropic's API, takes unprocessed events 20 per call and returns a category, a 0 to 100 hotness score, notable names and a reason." },
      { step: "Serve a merged feed", detail: "FastAPI hides past events, merges duplicates and filters by city, category, free entry and keyword, sorted by hotness or date, for a Next.js site." },
      { step: "Answer with tools", detail: "A chat agent uses five tools (search, details, similar events, stats, today's date) across up to six model calls, then answers with at most five picks and links." },
    ],
    features: [
      "Seven sources: AllEvents, Lu.ma, Eventbrite, HighApe, BookMyShow, Skillbox and Townscript",
      "Claude gives each event one of 13 categories and a hotness score",
      "Notable names (performers, hosts, speakers) extracted, shown on cards and searchable",
      "Duplicate listings across sites merged into one card that names every source",
      "Real RSVP counts from Lu.ma, and every card links back to the original listing",
      "Keyword search, city and category filters, free-entry toggle, sort by hotness or date",
      "Chat agent with five tools that shows which tools it called for each answer",
    ],
    numbers: [
      { value: "7", label: "event sites scraped" },
      { value: "13", label: "event categories" },
      { value: "20", label: "events per Claude call" },
      { value: "5", label: "chat agent tools" },
    ],
    status:
      "Scraping, deduplication, Lu.ma RSVP counts, Claude enrichment, the feed and chat are implemented. Chat works only with an OpenRouter key; its direct Anthropic path is not wired up yet. The README suggests extracting capacity, dress code and age limits from descriptions, and adding Meetup.com.",
  },
};
