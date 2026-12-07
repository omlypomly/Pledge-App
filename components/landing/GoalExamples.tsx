import { Apple, Bike, BookOpen, Cigarette, Code2, Dumbbell, Moon, PiggyBank } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const goals = [
  { icon: Dumbbell, title: "Fitness", example: "Lose 10 kg in 6 months" },
  { icon: Bike, title: "Running and cycling", example: "Finish a half marathon" },
  { icon: PiggyBank, title: "Saving", example: "Save $5,000 in 3 months" },
  { icon: Cigarette, title: "Quitting smoking", example: "100 smoke-free days" },
  { icon: BookOpen, title: "Reading", example: "Read 24 books this year" },
  { icon: Code2, title: "Learning to code", example: "Ship a side project" },
  { icon: Moon, title: "Sleep", example: "8 hours a night for 90 days" },
  { icon: Apple, title: "Eating well", example: "30 days of home cooking" },
];

export function GoalExamples() {
  return (
    <section className="border-y border-stroke-2 bg-surface">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <SectionHeading
          title="Works for any goal you can prove"
          description="If you can show progress with a photo, a screenshot or a document, you can make it a challenge."
        />
        <ul className="mt-10 grid gap-px overflow-hidden rounded-lg border border-stroke-2 bg-stroke-2 sm:grid-cols-2 lg:grid-cols-4">
          {goals.map((goal) => (
            <li key={goal.title} className="flex items-start gap-3 bg-surface p-4">
              <goal.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-fg" />
              <div>
                <p className="text-body font-semibold">{goal.title}</p>
                <p className="text-body text-fg-3">{goal.example}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
