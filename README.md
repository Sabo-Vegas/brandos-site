# BrandOS

Done-for-you AI marketing agency site and Meta-ad quiz funnel.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The quiz lives at `/quiz/marketing`.

## Static export for Render

This app builds as a static export. On Render, create a Static Site with:

- Build command: `npm ci && npm run build`
- Publish directory: `out`

```bash
npm run build
```

The quiz and strategy-call form keep their answers in the browser. There is no server API route.

## What is included

- Landing page with a looping showcase video, real photography, approval mockup, channels, pricing, and FAQ
- Six-step quiz at `/quiz/marketing`, including `?url=` from the homepage, ending in a 30-day growth plan

Contact: hello@brandos.ai
