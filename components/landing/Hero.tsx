import Link from "next/link";
import { CalendarClock, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

type Status = "Checked in" | "Due Friday" | "Out";

const people: { name: string; avatar: string; status: Status }[] = [
  { name: "Sam", avatar: "bg-brand text-on-brand", status: "Checked in" },
  { name: "Ana", avatar: "bg-sky text-canvas", status: "Checked in" },
  { name: "Kai", avatar: "bg-marigold text-canvas", status: "Due Friday" },
  { name: "Jo", avatar: "bg-peach text-canvas", status: "Out" },
];

const statusStyle: Record<Status, string> = {
  "Checked in": "bg-success-subtle text-success",
  "Due Friday": "bg-warning-subtle text-warning",
  Out: "bg-surface-3 text-fg-3",
};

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

/** A static picture of a challenge page, so visitors see what they'd actually use. */
function ChallengePreview() {
  return (
    <figure className="relative mx-auto w-full max-w-md">
      <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rotate-2 rounded-2xl bg-teal-subtle" />

      <div className="relative rounded-2xl border border-stroke-2 bg-surface shadow-28">
        <div className="flex items-start justify-between gap-4 border-b border-stroke-2 p-5">
          <div>
            <p className="text-caption font-semibold text-fg-3">Example challenge</p>
            <p className="mt-0.5 text-body-lg font-bold">Run a 10K by March</p>
            <p className="text-body text-fg-3">Milestone 2 of 4 · $50 each</p>
          </div>
          <div className="text-right">
            <p className="font-display text-title-3 font-bold">$200</p>
            <p className="text-caption text-fg-3">in the pool</p>
          </div>
        </div>

        <ul className="divide-y divide-stroke-2 px-5">
          {people.map((p) => (
            <li key={p.name} className="flex items-center gap-3 py-3">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-body font-bold ${p.avatar}`}>
                {p.name[0]}
              </span>
              <span className={`flex-1 text-body font-semibold ${p.status === "Out" ? "text-fg-3 line-through" : ""}`}>
                {p.name}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-caption font-semibold ${statusStyle[p.status]}`}>
                {p.status}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-stroke-2 bg-surface-2 p-5">
          <div className="flex items-center gap-2 whitespace-nowrap text-body">
            <CalendarClock className="h-4 w-4 text-warning" />
            <span>
              <span className="font-bold">Run 5K</span>
              <span className="text-fg-3"> · due Friday</span>
            </span>
          </div>
          <span className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-3 text-body font-semibold text-on-brand">
            <Upload className="h-4 w-4" />
            Submit proof
          </span>
        </div>
      </div>
      <figcaption className="sr-only">
        An example challenge with four people. Two have checked in, one is due Friday, and one is out.
      </figcaption>
    </figure>
  );
}

export function Hero() {
  return (
    <section className="border-b border-stroke-2 bg-surface">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div>
          <h1 className="font-display text-title-1 font-bold tracking-tight sm:text-large-title">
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
        <ChallengePreview />
      </div>
    </section>
  );
}
