import { auth } from "@clerk/nextjs/server";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { Hero } from "@/components/landing/Hero";
import { Steps } from "@/components/landing/Steps";
import { FinalCta } from "@/components/landing/FinalCta";
import { MoneyRain } from "@/components/landing/MoneyRain";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default async function LandingPage() {
  const { userId } = await auth();
  const startHref = userId ? "/challenges/create" : "/sign-up";

  return (
    <div className="min-h-screen bg-canvas text-fg-1">
      <MoneyRain />
      <LandingHeader />
      <main>
        <Hero startHref={startHref} />
        <Steps />
        <FinalCta href={startHref} />
      </main>
      <LandingFooter />
    </div>
  );
}
