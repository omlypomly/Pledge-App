import { Apple, Bike, BookOpen, Cigarette, Code2, Dumbbell, Moon, PiggyBank } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { accents, type Accent } from "./accents";

const goals: { icon: typeof Dumbbell; accent: Accent; title: string; example: string }[] = [
  { icon: Dumbbell, accent: "peach", title: "Fitness", example: "Lose 10 kg in 6 months" },
  { icon: Bike, accent: "sky", title: "Running and cycling", example: "Finish a half marathon" },
  { icon: PiggyBank, accent: "brand", title: "Saving", example: "Save $5,000 in 3 months" },
  { icon: Cigarette, accent: "teal", title: "Quitting smoking", example: "100 smoke-free days" },
  { icon: BookOpen, accent: "marigold", title: "Reading", example: "Read 24 books this year" },
  { icon: Code2, accent: "sky", title: "Learning to code", example: "Ship a side project" },
  { icon: Moon, accent: "teal", title: "Sleep", example: "8 hours a night for 90 days" },
  { icon: Apple, accent: "peach", title: "Eating well", example: "30 days of home cooking" },
];

export function GoalExamples() {
  return (
    <section className="border-y border-stroke-2 bg-surface">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <SectionHeading
          title="Works for any goal you can prove"
          description="If you can show progress with a photo, a screenshot or a document, you can make it a challenge."
        />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {goals.map((goal) => (
            <li
              key={goal.title}
              className="lift hover-wiggle flex items-center gap-3 rounded-xl border border-stroke-2 bg-surface-2 p-4"
            >
              <span className={`wiggle-target flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${accents[goal.accent]}`}>
                <goal.icon className="h-5 w-5" />
              </span>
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
