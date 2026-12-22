import { Camera, HandCoins, Users } from "lucide-react";
import { accents, type Accent } from "./accents";

const steps: { icon: typeof Camera; accent: Accent; title: string; body: string }[] = [
  {
    icon: HandCoins,
    accent: "brand",
    title: "Make a pledge",
    body: "Pick a goal, set the milestones and choose what's at stake.",
  },
  {
    icon: Users,
    accent: "sky",
    title: "Bring your friends",
    body: "Everyone puts in the same stake. Now nobody wants to be the one who quits.",
  },
  {
    icon: Camera,
    accent: "marigold",
    title: "Prove it or lose it",
    body: "Check in with proof at every milestone. Finish, and you split the pool.",
  },
];

export function Steps() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-14 px-6 py-20">
      <h2 className="font-display text-title-2 font-bold tracking-tight">Three steps. Real stakes.</h2>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="lift hover-wiggle relative overflow-hidden rounded-xl border border-stroke-2 bg-surface p-6 shadow-4">
            <span aria-hidden className="absolute right-4 top-3 font-display text-[56px] font-bold leading-none text-surface-3">
              {i + 1}
            </span>
            <span className={`wiggle-target relative flex h-11 w-11 items-center justify-center rounded-full ${accents[step.accent]}`}>
              <step.icon className="h-5 w-5" />
            </span>
            <h3 className="relative mt-4 text-body-lg font-bold">{step.title}</h3>
            <p className="relative mt-1 text-body text-fg-2">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
