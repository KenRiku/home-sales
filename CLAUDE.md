# CLAUDE.md — Developer Context for OpenClose

## What This Project Is

OpenClose is an AI-powered For Sale By Owner (FSBO) real estate platform that lets homeowners sell their homes without paying agent commissions. It replaces the three core agent functions — pricing, marketing, and paperwork — with AI-generated outputs: a comparative market analysis with comparable sales, professional marketing copy (listings, social posts, buyer emails), and state-specific legal document templates. Built as a Next.js 14 monolith with OpenAI GPT-4o.

## Architecture

```
/
├── app/                        # Next.js App Router
│   ├── page.tsx                # Public landing page
│   ├── layout.tsx              # Root layout (SessionProvider + ToastProvider + Navbar)
│   ├── globals.css             # Global styles, CSS variables, Google Fonts import
│   ├── signup/page.tsx         # Sign-up form (client)
│   ├── login/page.tsx          # Login form (client)
│   ├── dashboard/page.tsx      # User dashboard (server, shows property + AI tool links)
│   ├── properties/
│   │   └── new/page.tsx        # Multi-step property onboarding wizard (client)
│   │   └── [id]/
│   │       ├── pricing/page.tsx    # AI pricing analysis page (client)
│   │       ├── marketing/page.tsx  # AI marketing content page (client)
│   │       └── legal/page.tsx      # AI legal documents page (client)
│   └── api/
│       ├── auth/[...nextauth]/route.ts  # NextAuth handlers
│       ├── auth/signup/route.ts         # User registration endpoint
│       └── properties/
│           ├── route.ts                 # GET (list) + POST (create) properties
│           └── [id]/
│               ├── route.ts             # GET single property
│               ├── pricing/route.ts     # POST (generate/regen) + GET pricing analysis
│               ├── marketing/route.ts   # POST (generate/regen) + GET marketing content
│               └── legal/route.ts       # POST (generate/regen) + GET legal documents
├── components/
│   ├── layout/
│   │   ├── navbar.tsx          # Sticky navbar with auth state
│   │   └── session-provider.tsx # Client wrapper for NextAuth SessionProvider
│   └── ui/
│       ├── button.tsx          # Button with variants (primary/secondary/ghost/outline/danger)
│       ├── input.tsx           # Input with label/error/hint
│       ├── select.tsx          # Select with label/error
│       ├── card.tsx            # Card/CardHeader/CardBody/CardFooter
│       └── toast.tsx           # Toast notification system (context + hook)
├── lib/
│   ├── auth.ts                 # NextAuth config (exports auth, signIn, signOut, GET, POST)
│   ├── prisma.ts               # PrismaClient singleton with Neon adapter
│   ├── openai.ts               # OpenAI client (lazy init to avoid build-time errors)
│   └── utils.ts                # cn(), formatPrice()
├── prisma/
│   └── schema.prisma           # Data models
├── prisma.config.ts            # Prisma 7 config with datasource URL
└── middleware.ts               # Auth middleware (protects /dashboard, /properties routes)
```

## Key Files

- **`lib/auth.ts`** — NextAuth configuration. Exports `auth` (server session), `signIn`, `signOut`, and HTTP handlers. Uses JWT strategy with credentials provider. Maps `passwordHash` field.
- **`lib/prisma.ts`** — Singleton Prisma client using `@prisma/adapter-neon`. Must use lazy init pattern to avoid Edge Runtime issues.
- **`lib/openai.ts`** — Lazy OpenAI initialization. Uses `getOpenAI()` to avoid initializing at build time when `OPENAI_API_KEY` may not be available.
- **`middleware.ts`** — Wraps `auth` from NextAuth to protect routes server-side.
- **`app/api/properties/[id]/pricing/route.ts`** — The core AI endpoint. Takes property details, sends structured prompt to GPT-4o, parses JSON response, upserts to database.
- **`prisma.config.ts`** — Prisma 7 config file (root level). Sets `datasource.url` from env.

## Data Flow

**User action → component → API → DB:**
1. User submits a form (e.g., property onboarding)
2. Client component calls `fetch('/api/properties', { method: 'POST', body: JSON.stringify(data) })`
3. API route calls `auth()` to verify session, validates body with Zod, writes to DB via Prisma
4. Returns JSON response → client shows toast + redirects

**AI generation flow:**
1. User clicks "Generate" button on pricing/marketing/legal page
2. Client POSTs to `/api/properties/[id]/[feature]`
3. API route fetches property from DB, constructs structured prompt, calls `openai.chat.completions.create()`
4. Parses JSON response, upserts record to DB, returns parsed data
5. Client renders the result in UI

## Stack Decisions

- **Next.js 14 App Router**: Server components for auth-gated pages (no client bundle for auth logic), API routes as serverless functions
- **NextAuth v5 beta**: Required for App Router compatibility; uses `auth()` in server components and middleware
- **Neon + Prisma + PrismaNeon adapter**: Neon is serverless-compatible PostgreSQL; the adapter handles connection pooling correctly in serverless environments. Must use `@prisma/adapter-neon` — raw `PrismaClient` doesn't work on serverless without it
- **GPT-4o with `response_format: { type: 'json_object' }`**: Forces structured JSON output for reliable parsing; avoids regex extraction
- **No SQLite**: The `@prisma/adapter-neon` pattern requires PostgreSQL; SQLite won't work on Vercel

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string (Neon format: `postgresql://user:pass@host/db?sslmode=require`) |
| `AUTH_SECRET` | NextAuth JWT signing secret — generate with `openssl rand -base64 32` |
| `OPENAI_API_KEY` | OpenAI API key for GPT-4o requests |

## How to Run Locally

```bash
npm install          # installs deps + runs prisma generate (postinstall)
cp .env.example .env.local   # fill in vars
npx prisma db push   # push schema to DB (no migration history needed for dev)
npm run dev          # start at http://localhost:3000
```

## Known Quirks

- **Prisma 7 config**: Uses `prisma.config.ts` at root (not `schema.prisma`) for datasource URL. The `schema.prisma` datasource block has NO `url` field.
- **OpenAI lazy init**: `lib/openai.ts` exports a proxy object that initializes on first use. This prevents a build-time error when `OPENAI_API_KEY` isn't set.
- **Google Fonts in CSS**: Fonts are loaded via `@import` in `globals.css`. This works but for better performance in production, move to `next/font`.
- **Social media icons**: Lucide React doesn't have Instagram/Facebook/Twitter brand icons. Marketing page uses `Camera`, `Globe`, `Hash` as stand-ins.
- **Speed preference slider**: When the user moves the slider, there's an 800ms debounce before re-calling the AI. This triggers a full re-generation, which can be slow and expensive. A future optimization would be to interpolate price locally.

## What's NOT Implemented

- **Payment processing**: No Stripe or billing. The $999 flat fee is mentioned on the landing page but not enforced.
- **MLS/Zillow integration**: All AI-generated comparables are estimated by GPT-4o, not real MLS data. Clearly labeled as AI-estimated.
- **PDF downloads**: Mentioned in the plan but not implemented. Content is copy-paste only.
- **Google OAuth**: Only credentials (email/password) provider is configured.
- **Multi-property support**: The dashboard shows only the first property. The DB schema supports multiple properties per user.
- **Real-time updates**: No WebSocket/SSE for long-running AI calls. User waits synchronously.
- **Property photo upload**: UI mentions optional photos but no storage integration is built.
- **Edit property**: No UI to edit a property after creation.
