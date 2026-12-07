import Link from "next/link";
import { CheckCircle2, PartyPopper, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const checks = [
  "Photo metadata matches the check-in date",
  "No duplicate of an earlier submission",
  "Progress is consistent with earlier check-ins",
];

const friends = [
  { initial: "S", className: "bg-brand text-on-brand" },
  { initial: "A", className: "bg-sky text-canvas" },
  { initial: "K", className: "bg-marigold text-canvas" },
  { initial: "J", className: "bg-peach text-canvas" },
];

function Squiggle() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 16"
      preserveAspectRatio="none"
      className="absolute -bottom-2 left-0 h-3 w-full text-marigold"
    >
      <path
        d="M2 10 C 40 2, 70 14, 110 8 S 180 2, 220 9 S 280 12, 298 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ExampleReview() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Card stacked behind for depth */}
      <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-3 rounded-2xl bg-teal-subtle" />

      <div className="relative -rotate-1 rounded-2xl border border-stroke-2 bg-surface shadow-28 animate-bob">
        <div className="flex items-center justify-between border-b border-stroke-2 px-5 py-4">
          <div>
            <p className="text-caption text-fg-3">Example check-in</p>
            <p className="text-body font-semibold">Run a 10K: week 6 milestone</p>
          </div>
          <span className="inline-flex h-7 items-center gap-1 rounded-full bg-success-subtle px-2.5 text-caption font-semibold text-success">
            <ShieldCheck className="h-3.5 w-3.5" />
            Approved
          </span>
        </div>
        <ul className="space-y-3 px-5 py-4">
          {checks.map((check) => (
            <li key={check} className="flex items-start gap-2 text-body text-fg-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              {check}
            </li>
          ))}
        </ul>
        <div className="border-t border-stroke-2 px-5 py-4">
          <div className="mb-2 flex items-center justify-between text-body">
            <span className="text-fg-2">AI confidence</span>
            <span className="font-semibold">91%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-3">
            <div className="h-full w-[91%] rounded-full bg-brand" />
          </div>
          <p className="mt-2 text-caption text-fg-3">
            Scores of 80% or higher are approved automatically. Lower scores go to a group vote.
          </p>
        </div>
      </div>

      {/* Floating chips */}
      <div className="absolute -right-6 -top-10 rotate-6 rounded-full bg-marigold px-3 py-1.5 text-body font-semibold text-canvas shadow-16 animate-pop-in [animation-delay:300ms]">
        <span className="inline-flex items-center gap-1.5">
          <PartyPopper className="h-4 w-4" />
          +$240 payout
        </span>
      </div>
      <div className="absolute -bottom-6 -left-4 flex items-center gap-2 rounded-full border border-stroke-2 bg-surface px-3 py-1.5 shadow-16 animate-pop-in [animation-delay:500ms]">
        <div className="flex -space-x-2">
          {friends.map((f) => (
            <span
              key={f.initial}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-caption font-semibold ring-2 ring-surface ${f.className}`}
            >
              {f.initial}
            </span>
          ))}
        </div>
        <span className="text-caption font-semibold">4 friends are in</span>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-stroke-2 bg-surface">
      {/* Soft colour dots */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute left-[8%] top-16 h-3 w-3 rounded-full bg-marigold" />
        <span className="absolute left-[46%] top-24 h-2 w-2 rounded-full bg-sky" />
        <span className="absolute bottom-20 left-[38%] h-4 w-4 rounded-full bg-peach/70" />
        <span className="absolute right-[6%] bottom-16 h-2.5 w-2.5 rounded-full bg-teal" />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div className="animate-pop-in">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold-subtle px-3 py-1 text-caption font-semibold text-marigold">
            <Sparkles className="h-3.5 w-3.5" />
            Goals are easier with friends
          </span>
          <h1 className="mt-5 font-display text-title-1 font-semibold sm:text-large-title">
            Put money behind{" "}
            <span className="relative inline-block text-brand-fg">
              your goals
              <Squiggle />
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-body-lg text-fg-2">
            Start a challenge with friends and everyone puts in a stake. Check in at
            each milestone to stay in. When the challenge ends, the people who
            finished split the pool.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/challenges/create">Start a challenge</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#how-it-works">See how it works</a>
            </Button>
          </div>
        </div>
        <ExampleReview />
      </div>
    </section>
  );
}
