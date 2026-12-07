import { LandingHeader } from "@/components/landing/LandingHeader";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { GoalExamples } from "@/components/landing/GoalExamples";
import { Verification } from "@/components/landing/Verification";
import { Pricing } from "@/components/landing/Pricing";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-fg-1">
      <LandingHeader />
      <main>
        <Hero />
        <HowItWorks />
        <GoalExamples />
        <Verification />
        <Pricing />
      </main>
      <LandingFooter />
    </div>
  );
}
