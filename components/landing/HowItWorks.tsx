import { Award, CheckCircle2, Target, Users } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const steps = [
  {
    icon: Target,
    title: "Create a challenge",
    description:
      "Choose a goal, a deadline and how much each person stakes. Specific goals work best, like running a 5K or finishing a course.",
  },
  {
    icon: Users,
    title: "Invite friends",
    description:
      "Share the invite link. Each person's stake is charged when they join and held until the challenge ends.",
  },
  {
    icon: CheckCircle2,
    title: "Check in at each milestone",
    description:
      "Submit proof at every checkpoint. If you miss a milestone, you're out of the challenge and your stake stays in the pool.",
  },
  {
    icon: Award,
    title: "Split the pool",
    description:
      "When the challenge ends, everyone who finished shares the pool equally.",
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
          <li key={step.title} className="rounded-lg border border-stroke-2 bg-surface p-5 shadow-2">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-subtle text-brand-fg">
                <step.icon className="h-4 w-4" />
              </span>
              <span className="text-caption font-semibold text-fg-3">Step {i + 1}</span>
            </div>
            <h3 className="mt-4 text-body-lg font-semibold">{step.title}</h3>
            <p className="mt-1 text-body text-fg-2">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
