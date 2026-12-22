"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Link2, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { completeOnboarding } from "@/lib/actions/users";
import { validateDisplayName, validateUsername } from "@/lib/validation/profile";
import { Field, invalidClass } from "@/components/challenges/create/Field";
import { cn } from "@/lib/utils";

const INTERESTS = [
  { value: "FITNESS_RUNNING", label: "Running" },
  { value: "FITNESS_WEIGHT_LOSS", label: "Weight loss" },
  { value: "FITNESS_CYCLING", label: "Cycling" },
  { value: "FINANCE_SAVINGS", label: "Saving money" },
  { value: "FINANCE_DEBT_PAYOFF", label: "Paying off debt" },
  { value: "HABIT_READING", label: "Reading" },
  { value: "HABIT_QUIT_SMOKING", label: "Quitting smoking" },
  { value: "LEARNING_CODING", label: "Learning to code" },
  { value: "LEARNING_LANGUAGE", label: "A new language" },
  { value: "CUSTOM", label: "Something else" },
];

const STEPS = ["You", "The rules", "Your goal", "Start"];

type Errors = Record<string, string>;

export function OnboardingFlow({
  defaultName,
  defaultUsername,
  next,
}: {
  defaultName: string;
  defaultUsername: string;
  next: string | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, startSaving] = useTransition();
  const [displayName, setDisplayName] = useState(defaultName);
  const [username, setUsername] = useState(defaultUsername);
  const [isAdult, setIsAdult] = useState(false);
  const [acceptsTerms, setAcceptsTerms] = useState(false);
  const [interest, setInterest] = useState<string | null>(null);
  const [invite, setInvite] = useState("");

  function continueFromProfile() {
    const e: Errors = {};
    const n = validateDisplayName(displayName);
    if (n) e.displayName = n;
    const u = validateUsername(username);
    if (u) e.username = u;
    setErrors(e);
    if (!Object.keys(e).length) setStep(1);
  }

  function continueFromRules() {
    const e: Errors = {};
    if (!isAdult) e.isAdult = "You need to be 18 or older to put money on a challenge.";
    if (!acceptsTerms) e.acceptsTerms = "Agree to the terms to continue.";
    setErrors(e);
    if (Object.keys(e).length) return;

    // Save now, so the account is set up even if they close the tab on the next steps.
    startSaving(async () => {
      const result = await completeOnboarding({ displayName, username, isAdult, acceptsTerms });
      if (result.ok) {
        setStep(next ? 3 : 2);
        return;
      }
      setErrors(result.errors);
      if (result.errors.displayName || result.errors.username) setStep(0);
    });
  }

  function openInvite() {
    const code = invite.trim().split("/").filter(Boolean).pop() ?? "";
    if (!/^[A-Za-z0-9_-]{4,40}$/.test(code)) {
      setErrors({ invite: "Paste the whole invite link, or just the code at the end of it." });
      return;
    }
    router.push(`/challenges/join/${code}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <ol className="flex gap-2" aria-label="Steps">
        {STEPS.map((label, i) => (
          <li key={label} className="flex-1">
            <div className={cn("h-1.5 rounded-full", i <= step ? "bg-brand" : "bg-surface-3")} />
            <span className={cn("mt-1.5 block text-caption", i === step ? "font-bold text-fg-1" : "text-fg-3")}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8">
        {step === 0 && (
          <section className="space-y-5">
            <header>
              <h1 className="font-display text-title-2 font-bold">Welcome to Pledge</h1>
              <p className="mt-1 text-body-lg text-fg-2">This is how your friends will see you in challenges.</p>
            </header>
            <Field id="displayName" label="Your name" error={errors.displayName}>
              <Input id="displayName" autoFocus maxLength={40} value={displayName} onChange={(e) => setDisplayName(e.target.value)} aria-invalid={!!errors.displayName} className={cn(errors.displayName && invalidClass)} />
            </Field>
            <Field id="username" label="Username" hint="Lowercase letters, numbers and underscores." error={errors.username}>
              <Input id="username" maxLength={20} value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} aria-invalid={!!errors.username} className={cn(errors.username && invalidClass)} />
            </Field>
            <Button size="lg" className="w-full" onClick={continueFromProfile}>
              Continue <ArrowRight />
            </Button>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-5">
            <header>
              <h1 className="font-display text-title-2 font-bold">Before you put money down</h1>
              <p className="mt-1 text-body-lg text-fg-2">Real money is at stake, so a couple of things first.</p>
            </header>
            <ul className="space-y-2 rounded-xl bg-surface-2 p-4 text-body text-fg-2">
              <li>• Your stake is charged when you join a challenge and held until it ends.</li>
              <li>• Miss a milestone and you&apos;re out. Your stake stays in the pool.</li>
              <li>• People who finish split the pool. Pledge keeps 10%.</li>
            </ul>
            <Checkbox id="isAdult" checked={isAdult} onChange={setIsAdult} error={errors.isAdult}>
              I&apos;m 18 or older.
            </Checkbox>
            <Checkbox id="acceptsTerms" checked={acceptsTerms} onChange={setAcceptsTerms} error={errors.acceptsTerms}>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="font-semibold text-brand-fg underline">terms of service</Link> and{" "}
              <Link href="/privacy" target="_blank" className="font-semibold text-brand-fg underline">privacy policy</Link>.
            </Checkbox>
            {errors.form && <p role="alert" className="text-caption font-semibold text-danger">{errors.form}</p>}
            <div className="flex gap-3">
              <Button variant="outline" size="lg" onClick={() => setStep(0)} disabled={saving}>Back</Button>
              <Button size="lg" className="flex-1" onClick={continueFromRules} disabled={saving}>
                {saving ? <><Loader2 className="animate-spin" /> Saving</> : <>Continue <ArrowRight /></>}
              </Button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-5">
            <header>
              <h1 className="font-display text-title-2 font-bold">What do you want to work on?</h1>
              <p className="mt-1 text-body-lg text-fg-2">Pick one to get a head start. You can change it later.</p>
            </header>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i.value}
                  type="button"
                  aria-pressed={interest === i.value}
                  onClick={() => setInterest(i.value)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-body transition-colors",
                    interest === i.value ? "border-brand bg-brand-subtle font-semibold text-brand-fg" : "border-stroke-1 hover:bg-surface-hover"
                  )}
                >
                  {i.label}
                </button>
              ))}
            </div>
            <Button size="lg" className="w-full" onClick={() => setStep(3)}>
              {interest ? "Continue" : "Skip for now"} <ArrowRight />
            </Button>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-5">
            <header>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-on-brand">
                <Check className="h-6 w-6" />
              </span>
              <h1 className="mt-4 font-display text-title-2 font-bold">You&apos;re in, {displayName.trim().split(" ")[0]}</h1>
              <p className="mt-1 text-body-lg text-fg-2">
                {next ? "Pick up where you left off." : "Start your own challenge or join a friend's."}
              </p>
            </header>
            {next ? (
              <Button size="lg" className="w-full" onClick={() => router.push(next)}>
                Continue <ArrowRight />
              </Button>
            ) : (
              <>
                <Button size="lg" className="w-full" onClick={() => router.push(interest ? `/challenges/create?goal=${interest}` : "/challenges/create")}>
                  <Plus /> Start a challenge
                </Button>
                <div className="rounded-xl border border-stroke-2 p-4">
                  <Field id="invite" label="Got an invite link?" error={errors.invite}>
                    <div className="flex gap-2">
                      <Input id="invite" placeholder="Paste it here" value={invite} onChange={(e) => setInvite(e.target.value)} className={cn(errors.invite && invalidClass)} />
                      <Button variant="outline" onClick={openInvite}><Link2 /> Open</Button>
                    </div>
                  </Field>
                </div>
                <Button variant="ghost" className="w-full" onClick={() => router.push("/dashboard")}>
                  Go to my dashboard
                </Button>
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function Checkbox({
  id,
  checked,
  onChange,
  error,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-body">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--brand)]"
          aria-invalid={!!error}
        />
        <span>{children}</span>
      </label>
      {error && <p role="alert" className="ml-8 mt-1 text-caption font-semibold text-danger">{error}</p>}
    </div>
  );
}
