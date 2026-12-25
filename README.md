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

Then set `NEXT_PUBLIC_GRADER_API_URL=http://localhost:8787/api/grade` for the Next.js app. If the custom API is unreachable, the grader falls back to Google PageSpeed Insights.

## Static export for Render

This app builds as a static export. On Render, create a Static Site with:

- Build command: `npm ci && npm run build`
- Publish directory: `out`

```bash
npm run build
```

Quiz leads post from the browser to FormSubmit. Strategy-call buttons open the Google Calendar booking page. The website grader calls `grader-api` (or Google PageSpeed as a fallback). Deploy `grader-api` as its own Render Web Service with start command `npm start` and health check `/health`.

## What is included

- Landing page with a looping showcase video, real photography, approval mockup, channels, pricing, and FAQ
- Six-step quiz at `/quiz/marketing/`, including `?url=` from the homepage, ending in a delivered lead and a 30-day growth plan
- Free website grader at `/grader/` with a URL-first live scan, letter grade, and a gated Fix-It Action Plan unlocked with name, phone, and email
