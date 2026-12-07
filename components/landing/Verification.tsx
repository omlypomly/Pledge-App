import { Brain, Scale, Vote } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const layers = [
  {
    icon: Brain,
    title: "AI review",
    description:
      "Each photo or video is checked for metadata, duplicates and consistency with earlier check-ins, and gets a confidence score.",
  },
  {
    icon: Vote,
    title: "Group vote",
    description:
      "When the AI isn't sure, the other people in the challenge vote on the submission. The majority decides.",
  },
  {
    icon: Scale,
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
          <div key={layer.title} className="rounded-lg border border-stroke-2 bg-surface p-5 shadow-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-subtle text-brand-fg">
              <layer.icon className="h-4 w-4" />
            </span>
            <h3 className="mt-4 text-body-lg font-semibold">{layer.title}</h3>
            <p className="mt-1 text-body text-fg-2">{layer.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
