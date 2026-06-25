# CopyForge — AI E-commerce Copy Generator

Generate high-converting **product descriptions**, **SEO meta tags** and **social captions**
in seconds, powered by free AI models (Llama 3.3 · Gemini 2.0 · Mistral) via OpenRouter.

Built by [Raphael Moreira](https://mypotifolio.vercel.app) · Next.js · TypeScript · Tailwind CSS.

## Run locally

```bash
npm install
cp .env.example .env.local   # add your free OpenRouter key
npm run dev
```

Open http://localhost:3000

## Environment

| Variable | Required | Notes |
|---|---|---|
| `OPENROUTER_API_KEY` | optional | Free key from https://openrouter.ai/keys. Without it the app runs in demo mode (templated sample). |

## How it works

`POST /api/generate` builds a copywriting prompt and calls a free OpenRouter model,
returning structured JSON of description + SEO + social caption. The visitor needs
no key of their own — the demo "just works".
