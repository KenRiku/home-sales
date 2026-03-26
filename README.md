# OpenClose — AI-Powered FSBO Home Selling Platform

OpenClose helps homeowners sell their properties without a real estate agent, saving $15K–$25K in commissions. It uses AI to generate comparative market analyses, professional marketing content, and state-specific legal document templates.

## What It Does

1. **AI Pricing Analysis** — Comparative market analysis with recommended price range, confidence score, comparable sales, and a sell-fast vs. maximize-value slider
2. **AI Marketing Suite** — Professional listing descriptions, 3 social media post variants (Instagram/Facebook/Twitter), and a buyer outreach email
3. **AI Legal Assistant** — State-specific purchase agreement templates and disclosure checklists with attorney-flagged items

## How to Run Locally

### Prerequisites
- Node.js 18+
- PostgreSQL database (Neon recommended — free tier at neon.tech)
- OpenAI API key

### Setup

1. **Clone and install**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Fill in your DATABASE_URL, AUTH_SECRET, and OPENAI_API_KEY
   ```

3. **Generate AUTH_SECRET**
   ```bash
   openssl rand -base64 32
   ```

4. **Push the database schema**
   ```bash
   npx prisma db push
   ```

5. **Run the dev server**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

## How to Deploy (Vercel)

1. Push to GitHub
2. Connect repo to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `DATABASE_URL` — Neon PostgreSQL connection string
   - `AUTH_SECRET` — 32-byte random secret
   - `OPENAI_API_KEY` — OpenAI API key
4. Deploy — the `postinstall` script runs `prisma generate` automatically

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + custom design system
- **Auth**: NextAuth.js v5 (credentials provider)
- **Database**: PostgreSQL via Neon + Prisma ORM
- **AI**: OpenAI GPT-4o

## Disclaimer

Legal documents are templates only and do not constitute legal advice. Consult a licensed attorney before using any generated documents. OpenClose is not a licensed real estate broker.
