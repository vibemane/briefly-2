# Briefly

A Soft‑UI styled landing page + web app that turns long documents into:
- Summary bullets
- Decisions / risks / open questions
- Tasks (checklist)

This repo is **deployment-ready on Vercel**. It works in two modes:
- **AI mode (recommended):** calls a Vercel Function (`/api/summarize`) that uses the OpenAI API.
- **Local fallback:** if AI is unavailable (or fails), the app falls back to a lightweight in-browser heuristic summarizer.

---

## Tech stack
- Vite + React + TypeScript
- Client-side parsing:
  - PDF: `pdfjs-dist`
  - DOCX: `mammoth`
- Vercel Functions:
  - `api/health.ts`
  - `api/summarize.ts`

---

## Requirements
- Node.js 18+ (Node 20+ recommended)

---

## Run locally

```bash
npm install
npm run dev
```

Open the printed URL (usually `http://localhost:5173`).

### Local AI mode (optional)
For local development, Vercel Functions run in production on Vercel. If you want AI locally, the easiest path is:
- Deploy to Vercel (see below), then use that deployment for AI testing.

(You *can* also run Vercel’s local dev tooling, but it’s not required for normal UI development.)

---

## Deploy to Vercel (production)

### 1) Push to GitHub
Create a repo and push this project.

### 2) Import to Vercel
In Vercel:
- **New Project** → import the repo
- Build settings (usually auto-detected for Vite):
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`

### 3) Set environment variables
In Vercel → Project → **Settings → Environment Variables**:
- `OPENAI_API_KEY` (required to enable AI)
- `OPENAI_MODEL` (optional, default `gpt-5`)

You can copy keys from `.env.example`.

### 4) Redeploy
After adding env vars, redeploy (Vercel will rebuild with the new configuration).

---

## App usage
- Upload **PDF / DOCX / TXT** or paste text.
- Press **⌘/Ctrl + Enter** to generate.
- Press **T** to load a sample document.
- Toggle **AI: On/Off** in the top right.

---

## API

### `GET /api/health`
Returns:
```json
{ "ok": true, "ai": true }
```
`ai` is `true` when `OPENAI_API_KEY` is configured.

### `POST /api/summarize`
Request body:
```json
{
  "title": "My document",
  "text": "...",
  "mode": "executive",
  "length": "medium"
}
```
Response:
```json
{
  "result": {
    "summaryBullets": ["..."],
    "decisionsAndRisks": [{"type":"risk","text":"..."}],
    "tasks": [{"text":"...","confidence":0.7}]
  }
}
```

---

## Production notes (important)

### Privacy
- Parsing happens in the browser.
- In AI mode, the **extracted text** is sent to your serverless function and then to the OpenAI API.
- This repo does **not** store documents or text by default.

### Limits
- The function caps input to ~120k characters for safety.
- Best-effort in-memory rate limiting is enabled (30 requests/hour per IP). For serious production traffic, swap to a shared store (Redis/Upstash/KV) so the limit is consistent across regions/instances.

### Client-side routing
`vercel.json` includes a rewrite so `/app` works on refresh (SPA routing).

---

## Roadmap ideas
- Citations by page number for PDFs (store per-page text in the client and ask the model for referenced spans)
- Team workspaces + history (DB)
- Notion/Jira/Trello exports
- Authentication and billing

---

## License
MIT
