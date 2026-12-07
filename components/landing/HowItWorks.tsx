import { Award, CheckCircle2, Target, Users } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { accents, type Accent } from "./accents";

const steps: { icon: typeof Target; accent: Accent; title: string; description: string }[] = [
  {
    icon: Target,
    accent: "brand",
    title: "Create a challenge",
    description:
      "Choose a goal, a deadline and how much each person stakes. Specific goals work best, like running a 5K or finishing a course.",
  },
  {
    icon: Users,
    accent: "sky",
    title: "Invite friends",
    description:
      "Share the invite link. Each person's stake is charged when they join and held until the challenge ends.",
  },
  {
    icon: CheckCircle2,
    accent: "peach",
    title: "Check in at each milestone",
    description:
      "Submit proof at every checkpoint. If you miss a milestone, you're out and your stake stays in the pool.",
  },
  {
    icon: Award,
    accent: "marigold",
    title: "Split the pool",
    description: "When the challenge ends, everyone who finished shares the pool equally.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-14 px-6 py-20">
      <SectionHeading
        title="How Pledge works"
        description="Four steps from setting a goal to getting paid for reaching it."
      />
      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className="lift hover-wiggle relative overflow-hidden rounded-xl border border-stroke-2 bg-surface p-5 shadow-4"
          >
            <span
              aria-hidden
              className="absolute right-4 top-3 font-display text-[56px] font-semibold leading-none text-surface-3"
            >
              {i + 1}
            </span>
            <span className={`wiggle-target relative flex h-11 w-11 items-center justify-center rounded-full ${accents[step.accent]}`}>
              <step.icon className="h-5 w-5" />
            </span>
            <h3 className="relative mt-4 text-body-lg font-semibold">{step.title}</h3>
            <p className="relative mt-1 text-body text-fg-2">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
