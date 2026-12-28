# BrandOS

Done-for-you AI marketing agency site and Meta-ad quiz funnel.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The quiz lives at `/quiz/marketing/`. The free website grader lives at `/grader/`.

To run live HTML scans locally, start the grader API in another terminal:

```bash
cd grader-api
npm start
```

Then set `NEXT_PUBLIC_GRADER_API_URL=http://localhost:8787/api/grade` for the Next.js app. The grader prefers the BrandOS scanner, retries it if the service is waking up, and only uses Google PageSpeed as a last resort. Quota, 429, and timeout errors never appear in the UI; the built-in HTML/TTFB scan still returns a letter grade.

## Static export for Render

This app builds as a static export. On Render, create a Static Site with:

- Build command: `npm ci && npm run build`
- Publish directory: `out`

```bash
npm run build
```

Quiz leads post from the browser to FormSubmit. Strategy-call buttons open the Google Calendar booking page. The website grader calls `grader-api` first, then posts Step 2 to `POST /api/send-report` so the Full Fix-It Action Plan is emailed instead of unlocked on the page. Deploy `grader-api` as its own Render Web Service with start command `npm start` and health check `/health`. Optional: set `PAGESPEED_API_KEY` on that service. Required for emailed reports: set `SENDGRID_API_KEY`. Optional mail settings: `REPORT_FROM_EMAIL` and `LEAD_TO_EMAIL`. The site also shows a cookie consent banner and stores the choice in `brandos_cookie_consent`.

## What is included

- Landing page with a looping showcase video, real photography, approval mockup, channels, pricing, and FAQ
- Six-step quiz at `/quiz/marketing/`, including `?url=` from the homepage, ending in a delivered lead and a 30-day growth plan
- Free website grader at `/grader/` with a URL-only live scan, auto-detected city and main service, letter grade, and a Full Fix-It Action Plan that is emailed after a real name, phone, and email are submitted. Step 1 shows the overall letter grade only; the four category scores stay in the emailed report.
