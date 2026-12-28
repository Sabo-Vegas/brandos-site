# BrandOS Grader API

Lightweight Node.js server that performs live website scans for the BrandOS Website Grader.

## Run locally

```bash
cd grader-api
npm start
```

The server listens on `0.0.0.0:$PORT` (default `8787`).

- `GET /health` — liveness check
- `POST /api/grade` — body `{ "url": "https://example.com", "keyword": "optional keyword" }`

Optional environment variables:

- `PORT` — listen port
- `PAGESPEED_API_KEY` — Google PageSpeed Insights API key. The scanner still returns a full letter grade from its own HTML, TTFB, SEO, links, and tracking checks when PageSpeed is missing, quota-limited, or times out.
- `GRADER_ALLOWED_ORIGINS` — extra comma-separated browser origins allowed by CORS

## Deploy on Render

Create a Web Service with:

- Root directory: `grader-api`
- Build command: `npm install` (or leave empty; there are no runtime dependencies)
- Start command: `npm start`
- Health check path: `/health`

CORS allows `https://brandos.webandappbuilders.com`, `https://www.brandos.webandappbuilders.com`, `https://brandos-g7z2.onrender.com`, and localhost origins. Redeploy this service after CORS or scanner changes so the live grader can use the built-in fallback when Google PageSpeed is quota-limited.
