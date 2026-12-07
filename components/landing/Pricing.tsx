import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "./SectionHeading";

const included = [
  "Unlimited challenges",
  "You choose how many people can join",
  "AI review, group votes and dispute review",
  "Group chat for each challenge",
];

export function Pricing() {
  return (
    <section id="pricing" className="border-t border-stroke-2 bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-2">
        <SectionHeading
          title="Pricing"
          description="Pledge is free to join. When a challenge ends, Pledge keeps 10% of the pool and the people who finished split the rest."
        />
        <div className="relative rounded-2xl border border-stroke-2 bg-surface-2 p-6 shadow-8">
          <span aria-hidden className="absolute -right-3 -top-3 rotate-12 rounded-full bg-marigold px-3 py-1 text-caption font-semibold text-canvas shadow-8">Free to join</span>
          <p className="text-body font-semibold text-fg-2">Platform fee</p>
          <p className="mt-1 font-display text-title-1 font-semibold"><span className="text-brand-fg">10%</span> of the pool</p>
          <ul className="mt-5 space-y-2">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-2 text-body text-fg-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-fg" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-xl bg-marigold-subtle p-4 text-body text-fg-2">
            <span className="font-semibold text-fg-1">Example: </span>
            8 friends each stake $100, so the pool is $800 and the fee is $80. If 3
            people finish, each gets $240.
          </div>
          <Button asChild className="mt-6">
            <Link href="/challenges/create">Start a challenge</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
