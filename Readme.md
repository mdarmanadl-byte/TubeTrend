# TubeTrend AI

TubeTrend AI is a full-stack YouTube discovery engine that helps students find the best educational videos without drowning in low-signal results. Instead of ranking by popularity alone, it scores videos with a custom likability ratio, then layers transcript-aware summaries on top so users can judge quality in seconds.

## What it does

- Ranks YouTube tutorials using `likes / views * 100` instead of raw views alone
- Pulls transcript text when available and turns it into a concise summary
- Presents ranked results, quality scores, and summaries in a React dashboard
- Falls back to a demo dataset when API keys are missing so the app still runs locally

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Data sources: YouTube Data API v3, `youtube-transcript`
- AI summarization: Groq API with a metadata-based fallback

## Project structure

```text
.
├── backend
│   └── src
├── frontend
│   └── src
└── package.json
```

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy [backend/.env.example](/e:/vs_code/youtube/backend/.env.example) to `backend/.env` and add the keys you want to use.

```env
PORT=4000
YOUTUBE_API_KEY=your_youtube_key
GROQ_API_KEY=your_groq_key
GROQ_MODEL=openai/gpt-oss-20b
```

If you skip the API keys, the app still runs in demo mode with seeded example results.

### 3. Run the app

```bash
npm run start
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

`npm run dev` is still available if you prefer that command.

## API endpoints

- `GET /api/health`
- `GET /api/discover?query=material%20science&minLikability=1.5&maxResults=8`
- `GET /api/videos/:videoId/summary`

## Build

```bash
npm run build
```

## Roadmap ideas

- Add transcript chunk embeddings for semantic retrieval
- Support Gemini as an additional summary provider
- Cache ranked queries and summaries
- Add playlist and course-level analysis
