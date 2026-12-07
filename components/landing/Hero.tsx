import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const checks = [
  "Photo metadata matches the check-in date",
  "No duplicate of an earlier submission",
  "Progress is consistent with earlier check-ins",
];

function ExampleReview() {
  return (
    <div className="rounded-lg border border-stroke-2 bg-surface shadow-16">
      <div className="flex items-center justify-between border-b border-stroke-2 px-5 py-3">
        <div>
          <p className="text-caption text-fg-3">Example check-in</p>
          <p className="text-body font-semibold">Run a 10K: week 6 milestone</p>
        </div>
        <span className="inline-flex h-6 items-center gap-1 rounded-full bg-success-subtle px-2 text-caption font-semibold text-success">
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
        <div className="h-1 overflow-hidden rounded-full bg-surface-3">
          <div className="h-full w-[91%] rounded-full bg-brand" />
        </div>
        <p className="mt-2 text-caption text-fg-3">
          Scores of 80% or higher are approved automatically. Lower scores go to a group vote.
        </p>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="border-b border-stroke-2 bg-surface">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div>
          <h1 className="font-display text-title-1 font-semibold sm:text-large-title">
            Put money behind your goals
          </h1>
          <p className="mt-4 max-w-xl text-body-lg text-fg-2">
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
