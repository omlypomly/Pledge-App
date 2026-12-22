# Pledge

**Bet on yourself.** Pledge is a web app for accountability challenges with money at stake. A group of friends each puts a stake into a shared pool, checks in with photo proof at each milestone, and the people who finish split the pool.

[![Live site](https://img.shields.io/badge/live_site-pledge--app-2e7d32)](https://pledge-app-drab.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?logo=prisma&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?logo=stripe&logoColor=white)

[![Pledge landing page with an example challenge: four friends, a $200 pool and a check-in due Friday](docs/images/landing.png)](https://pledge-app-drab.vercel.app)

## Features

- **Challenges**: Create a challenge with a goal, milestones, a deadline and a stake, then invite friends with a link.
- **Stakes**: Each stake is paid through Stripe Checkout, and a webhook marks it as paid.
- **Proof checks**: Photos are checked for exact reuse and for camera dates outside the milestone. GPT-4o then scores the evidence.
- **Group vote**: Check-ins the AI isn't sure about go to the other people in the challenge.
- **Elimination**: A daily job knocks out anyone who missed a milestone, closes expired votes and ends finished challenges.
- **Progress**: XP and a global leaderboard.
- **Admin pages**: An overview of users, challenges and revenue, and a list of open disputes.

## Interesting problems

- **Not trusting the AI on its own.** A suspicious photo caps the AI's confidence score, so it can't be approved automatically. An exact copy of an earlier photo caps it at 20%, and a camera date outside the milestone caps it at 60%. Approval needs 80%, so both go to a group vote. See [`lib/ai/proof-checks.ts`](lib/ai/proof-checks.ts).
- **Ending a challenge fairly.** Nobody is knocked out while their check-in is still under review, and a challenge doesn't end until every check-in is decided. See [`lib/challenge-lifecycle.ts`](lib/challenge-lifecycle.ts).
- **Recording the result in one step.** Winners, their shares, the platform fee and their notifications are written in a single database transaction.

## Status

Pledge is a work in progress. These parts aren't finished:

- Payments need Stripe keys, so stakes can't be paid on a deployment without them.
- Each winner's share is calculated and recorded, but sending the money isn't connected to a page yet.
- The Pusher chat component is written but isn't on the challenge page yet.
- There are no automated tests yet.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 with Fluent-inspired theme tokens |
| Authentication | Clerk |
| Database | PostgreSQL with Prisma 7 |
| Payments | Stripe Checkout and webhooks |
| File uploads | UploadThing |
| Real-time chat (in progress) | Pusher |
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
   | `UPLOADTHING_TOKEN` | UploadThing dashboard |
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

Colours, type sizes, corner radii and shadows are defined once in `app/globals.css` and used as Tailwind classes, for example `bg-surface`, `text-fg-2`, `border-stroke-2`, `bg-brand` and `text-title-2`. The app has light and dark themes. Use these tokens instead of hex colours so that every screen stays consistent.

## How verification works

1. **Photo checks**: Reused photos and camera dates outside the milestone lower the highest score the AI can give.
1. **AI review**: GPT-4o checks the evidence. A confidence score of 80% or higher approves the check-in automatically.
1. **Group vote**: Lower scores go to the other people in the challenge. A 60% majority approves the check-in.
1. **Dispute review**: An admin resolves disputed or split results.

## How payouts work

When a challenge ends, Pledge keeps a 10% platform fee. The people who are still active split the rest equally. The shares are recorded as pending payouts.

```text
Net pool   = total pool × 0.9
Per winner = net pool ÷ number of winners
```

## Deploy

1. Import the repository into Vercel.
1. Add the environment variables from `.env.example`.
1. Vercel runs `npm run vercel-build`, which syncs the database schema with `prisma db push` before building. Changes that would lose data stop the deploy instead of running.
