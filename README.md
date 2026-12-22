# Pledge

Pledge is a web app for accountability challenges with money at stake. A group of friends each puts a stake into a shared pool, checks in at each milestone, and the people who finish split the pool.

## Features

- **Challenges**: Create a challenge with a goal, milestones, a deadline and a stake, then invite friends with a link.
- **Stakes and payouts**: Stakes are collected with Stripe Connect and held until the challenge ends.
- **Verification**: Each check-in goes through AI review, then a group vote if needed, then dispute review if someone objects.
- **Elimination**: If you miss a milestone, you're out of the challenge and your stake stays in the pool.
- **Chat**: Each challenge has a real-time group chat.
- **Progress**: XP, levels, streaks, badges and a global leaderboard.
- **Admin dashboard**: Manage users, challenges, disputes and revenue.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 with Fluent-inspired theme tokens |
| Authentication | Clerk |
| Database | PostgreSQL with Prisma 7 |
| Payments | Stripe Connect |
| File uploads | UploadThing |
| Real-time chat | Pusher |
| AI verification | OpenAI GPT-4o |

## Get started

### Prerequisites

- Node.js 20 or later
- A PostgreSQL database
- Accounts for Clerk, Stripe, UploadThing, OpenAI and Pusher

### Set up the project

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/omlypomly/Pledge-App.git
   cd Pledge-App
   npm install
   ```

1. Copy the example environment file:

   ```bash
   cp .env.example .env.local
   ```

1. In `.env.local`, fill in the values for each service:

   | Variable | Where to get it |
   | --- | --- |
   | `DATABASE_URL` | Your PostgreSQL provider |
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk dashboard |
   | `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe dashboard |
   | `UPLOADTHING_SECRET`, `UPLOADTHING_APP_ID` | UploadThing dashboard |
   | `OPENAI_API_KEY` | OpenAI platform |
   | `PUSHER_*`, `NEXT_PUBLIC_PUSHER_*` | Pusher dashboard |

1. Create the database tables:

   ```bash
   npx prisma db push
   ```

1. Start the development server:

   ```bash
   npm run dev
   ```

1. Open http://localhost:3000.

## Project structure

```text
app/                 Pages and API routes (App Router)
  (auth)/            Sign-in and sign-up
  api/               Webhooks, chat, AI and upload routes
  challenges/        Create, view, join and submit to challenges
  dashboard/         Signed-in home page
  admin/, disputes/  Admin tools
components/
  ui/                Shared components (button, card, input and so on)
  landing/           Sections of the landing page
  challenges/, dashboard/, chat/, gamification/, layout/, notifications/
lib/
  actions/           Server actions for challenges, submissions, payments and users
  ai/                AI verification
  prisma.ts          Prisma client
prisma/schema.prisma Database schema
```

## Design tokens

Colours, type sizes, corner radii and shadows are defined once in `app/globals.css` and used as Tailwind classes, for example `bg-surface`, `text-fg-2`, `border-stroke-2`, `bg-brand` and `text-title-2`. The app uses the dark theme. Use these tokens instead of hex colours so that every screen stays consistent.

## How verification works

1. **AI review**: GPT-4o checks the evidence. A confidence score of 80% or higher approves the check-in automatically.
1. **Group vote**: Lower scores go to the other people in the challenge. A 60% majority approves the check-in.
1. **Dispute review**: An admin resolves disputed or split results.

## How payouts work

When a challenge ends, Pledge keeps a 10% platform fee. The people who are still active split the rest equally.

```text
Net pool   = total pool × 0.9
Per winner = net pool ÷ number of winners
```

## Deploy

1. Import the repository into Vercel.
1. Add the environment variables from `.env.example`.
1. Vercel runs `npm run vercel-build`, which syncs the database schema with `prisma db push` before building. Changes that would lose data stop the deploy instead of running.
