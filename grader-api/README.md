# BrandOS Grader API

Lightweight Node.js server that performs live website scans for the BrandOS Website Grader.

## Run locally

```bash
cd grader-api
npm start
```

The server listens on `0.0.0.0:$PORT` (default `8787`).

- `GET /health` — liveness check
- `POST /api/grade` — body `{ "url": "https://example.com", "keyword": "optional keyword" }`. After a successful live scan, a Step 1 alert email is sent to Sabo in the background. The grade response is never delayed or failed if that alert cannot be delivered.
- `POST /api/send-report` — body `{ "name", "phone", "email", "report" }`. Validates the contact, emails the full BrandOS Website Grader Report & Fix-It Action Plan to the visitor, and sends a lead alert to Sabo.

The scanner auto-detects city/location and primary service from the homepage title, H1, meta description, JSON-LD, visible address, and phone area-code hints. The response includes `detected: { city, service, inferredKeyword, signals }`. If a caller still sends `keyword`, that value is used for the local SEO check; otherwise the inferred keyword is used. When a city or service cannot be confidently detected, the API returns `Not clearly detected on homepage`.

Optional environment variables:

- `PORT` — listen port
- `PAGESPEED_API_KEY` — Google PageSpeed Insights API key. The scanner still returns a full letter grade from its own HTML, TTFB, SEO, links, and tracking checks when PageSpeed is missing, quota-limited, or times out.
- `GRADER_ALLOWED_ORIGINS` — extra comma-separated browser origins allowed by CORS
- `SENDGRID_API_KEY` — required to email grader reports. If this is missing, `/api/send-report` returns a JSON error instead of pretending the report was sent.
- `REPORT_FROM_EMAIL` — SendGrid sender. Defaults to `webandappbuildersvegas@gmail.com`.
- `LEAD_TO_EMAIL` — inbox for lead alerts and Step 1 scan alerts. Defaults to `webandappbuildersvegas@gmail.com`.

## Deploy on Render

Create a Web Service with:

- Root directory: `grader-api`
- Build command: `npm install` (or leave empty; there are no runtime dependencies)
- Start command: `npm start`
- Health check path: `/health`

CORS allows `https://brandos.webandappbuilders.com`, `https://www.brandos.webandappbuilders.com`, `https://brandos-g7z2.onrender.com`, and localhost origins. Redeploy this service after CORS, scanner, or mail changes so the live grader can email reports. Set `SENDGRID_API_KEY` on the Render service before expecting `/api/send-report` to succeed.
