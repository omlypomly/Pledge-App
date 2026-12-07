import { Brain, Scale, Vote } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { accents } from "./accents";

const layers = [
  {
    icon: Brain,
    accent: accents.teal,
    title: "AI review",
    description:
      "Each photo or video is checked for metadata, duplicates and consistency with earlier check-ins, and gets a confidence score.",
  },
  {
    icon: Vote,
    accent: accents.sky,
    title: "Group vote",
    description:
      "When the AI isn't sure, the other people in the challenge vote on the submission. The majority decides.",
  },
  {
    icon: Scale,
    accent: accents.peach,
    title: "Dispute review",
    description:
      "If someone disputes a result, a moderator reviews the evidence and makes the final decision.",
  },
];

export function Verification() {
  return (
    <section id="verification" className="mx-auto max-w-6xl scroll-mt-14 px-6 py-20">
      <SectionHeading
        title="How check-ins are verified"
        description="Every submission goes through up to three checks before it counts."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {layers.map((layer) => (
          <div key={layer.title} className="lift hover-wiggle rounded-xl border border-stroke-2 bg-surface p-5 shadow-4">
            <span className={`wiggle-target flex h-11 w-11 items-center justify-center rounded-full ${layer.accent}`}>
              <layer.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-body-lg font-semibold">{layer.title}</h3>
            <p className="mt-1 text-body text-fg-2">{layer.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
