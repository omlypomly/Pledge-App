"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { addMonths } from "date-fns";
import { Check, ChevronLeft, ChevronRight, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InviteLink } from "@/components/challenges/InviteLink";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createChallenge } from "@/lib/actions/challenges";
import { checkGoal, draftDescription, draftMilestones } from "@/lib/actions/ai";
import {
  LIMITS,
  validateGoal,
  validateMilestones,
  validateProof,
  validateStakes,
  type Errors,
  type MilestoneInput,
} from "@/lib/validation/challenge";
import { cn } from "@/lib/utils";
import { Field, invalidClass } from "./Field";

const GOAL_OPTIONS = [
  { value: "FITNESS_WEIGHT_LOSS", label: "Weight loss" },
  { value: "FITNESS_RUNNING", label: "Running" },
  { value: "FITNESS_CYCLING", label: "Cycling" },
  { value: "FINANCE_SAVINGS", label: "Saving money" },
  { value: "FINANCE_DEBT_PAYOFF", label: "Paying off debt" },
  { value: "HABIT_QUIT_SMOKING", label: "Quitting smoking" },
  { value: "HABIT_READING", label: "Reading" },
  { value: "LEARNING_CODING", label: "Learning to code" },
  { value: "LEARNING_LANGUAGE", label: "Learning a language" },
  { value: "BUSINESS_REVENUE", label: "Business goal" },
  { value: "CUSTOM", label: "Something else" },
];

const PROOF_OPTIONS = [
  { value: "PHOTO_UPLOAD", label: "Photos", desc: "Progress or before-and-after photos" },
  { value: "VIDEO_UPLOAD", label: "Videos", desc: "Short clips showing the work" },
  { value: "STRAVA", label: "Strava screenshots", desc: "Runs and rides" },
  { value: "APPLE_HEALTH", label: "Health app screenshots", desc: "Steps, workouts, sleep" },
  { value: "BANK_STATEMENT", label: "Bank statements", desc: "Saving or paying off debt" },
  { value: "CUSTOM", label: "Anything else", desc: "Any photo, video or document" },
];

const DURATION_OPTIONS = [
  { value: 2, label: "2 months" },
  { value: 3, label: "3 months" },
  { value: 6, label: "6 months" },
  { value: 12, label: "12 months" },
];

const STEPS = ["Goal", "Proof", "Stakes", "Milestones", "Review"] as const;

function toDateInput(d: Date) {
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

function money(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n || 0);
}

export function CreateChallengeForm({ initialGoalType }: { initialGoalType?: string }) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [checking, startChecking] = useTransition();
  const [drafting, startDrafting] = useTransition();
  const [writing, startWriting] = useTransition();
  const [saving, startSaving] = useTransition();
  const [created, setCreated] = useState<{ id: string; inviteLink: string } | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    goalType: GOAL_OPTIONS.some((g) => g.value === initialGoalType) ? initialGoalType! : "",
    verificationMethod: "",
    durationMonths: 3,
    stakeAmount: 50,
    maxParticipants: 5,
  });
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { title: "", description: "", deadline: addMonths(new Date(), 1) },
  ]);

  const pool = useMemo(() => form.stakeAmount * form.maxParticipants, [form.stakeAmount, form.maxParticipants]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      const next = { ...e };
      delete next[key as string];
      return next;
    });
  }

  function updateMilestone(i: number, patch: Partial<MilestoneInput>) {
    setMilestones((ms) => ms.map((m, j) => (j === i ? { ...m, ...patch } : m)));
    setErrors((e) => {
      const next = { ...e };
      for (const k of Object.keys(patch)) delete next[`milestones.${i}.${k}`];
      return next;
    });
  }

  function errorsForStep(s: number): Errors {
    if (s === 0) return validateGoal(form);
    if (s === 1) return validateProof(form);
    if (s === 2) return validateStakes(form);
    if (s === 3) return validateMilestones(milestones, form.durationMonths);
    return {};
  }

  function next() {
    const found = errorsForStep(step);
    setErrors(found);
    if (Object.keys(found).length) return;

    if (step === 0) {
      // The rules above catch obvious junk instantly; the AI decides whether the goal makes sense.
      startChecking(async () => {
        const result = await checkGoal(form);
        if (result.ok) setStep(1);
        else setErrors(result.errors);
      });
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function writeDescriptionForMe() {
    const previous = form.description;
    // The writer works from the name and goal type, so those need to be filled in first.
    const { name, goalType } = validateGoal(form);
    if (name || goalType) {
      setErrors({ ...(name && { name }), ...(goalType && { goalType }) });
      return;
    }
    startWriting(async () => {
      try {
        const result = await draftDescription({ name: form.name, goalType: form.goalType, description: previous });
        if (!result.ok) {
          setErrors(result.errors as Errors);
          return;
        }
        update("description", result.description);
        toast.success(
          result.source === "ai" ? "Description written. Check it says what you mean." : "Here's a starter. Add your own numbers and details.",
          { action: { label: "Undo", onClick: () => update("description", previous) } }
        );
      } catch {
        toast.error("Couldn't write a description. Try again, or write your own.");
      }
    });
  }

  function draftWithAi() {
    startDrafting(async () => {
      try {
        const result = await draftMilestones(form);
        if ("error" in result) {
          toast.error(result.error);
          return;
        }
        const now = new Date();
        setMilestones(
          result.milestones.slice(0, LIMITS.milestonesMax).map((m, i) => ({
            title: m.title,
            description: m.description,
            targetValue: m.targetValue,
            targetUnit: m.targetUnit,
            deadline: addMonths(now, i + 1),
          }))
        );
        setErrors({});
        toast.success("Milestones drafted. Check them over before you continue.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Couldn't draft milestones. Add them yourself instead.");
      }
    });
  }

  function submit() {
    const all = { ...validateGoal(form), ...validateProof(form), ...validateStakes(form), ...validateMilestones(milestones, form.durationMonths) };
    if (Object.keys(all).length) {
      setErrors(all);
      const firstKey = Object.keys(all)[0];
      setStep(firstKey.startsWith("milestones") ? 3 : ["name", "description", "goalType"].includes(firstKey) ? 0 : firstKey === "verificationMethod" ? 1 : 2);
      return;
    }
    startSaving(async () => {
      const result = await createChallenge({ ...form, milestones });
      if (result.success) {
        setCreated({ id: result.challenge.id, inviteLink: result.challenge.inviteLink });
        return;
      }
      if ("errors" in result && result.errors) setErrors(result.errors as Errors);
      toast.error(result.error ?? "Couldn't create the challenge. Try again.");
    });
  }

  if (created) return <Created {...created} name={form.name} stake={form.stakeAmount} />;

  const err = (key: string) => errors[key];

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-title-2 font-bold">Create a challenge</h1>
      <p className="mt-1 text-body-lg text-fg-2">Set the goal, the proof and the stakes. You can invite people at the end.</p>

      <ol className="mt-8 flex gap-2" aria-label="Steps">
        {STEPS.map((label, i) => (
          <li key={label} className="flex-1">
            <div className={cn("h-1.5 rounded-full", i <= step ? "bg-brand" : "bg-surface-3")} />
            <span className={cn("mt-1.5 hidden text-caption sm:block", i === step ? "font-bold text-fg-1" : "text-fg-3")}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-2xl border border-stroke-2 bg-surface p-6 shadow-4">
        {step === 0 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="text-body font-semibold">What kind of goal is it?</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {GOAL_OPTIONS.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    aria-pressed={form.goalType === g.value}
                    onClick={() => update("goalType", g.value)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-body transition-colors",
                      form.goalType === g.value ? "border-brand bg-brand-subtle font-semibold text-brand-fg" : "border-stroke-1 hover:bg-surface-hover"
                    )}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              {err("goalType") && <p role="alert" className="mt-1.5 text-caption font-semibold text-danger">{err("goalType")}</p>}
            </fieldset>
            <Field id="name" label="Challenge name" hint="Short and specific, like “Run a 10K by March”." error={err("name")}>
              <Input id="name" value={form.name} maxLength={60} onChange={(e) => update("name", e.target.value)} aria-invalid={!!err("name")} className={cn(err("name") && invalidClass)} />
            </Field>
            <Field id="description" label="What does finishing look like?" hint="Say what you'll do and how you'll know it's done." error={err("description")}
              action={
                <Button type="button" variant="outline" size="sm" onClick={writeDescriptionForMe} disabled={writing || checking}>
                  {writing ? <Loader2 className="animate-spin" /> : <Sparkles />}
                  {writing ? "Writing" : form.description.trim() ? "Improve it" : "Write it for me"}
                </Button>
              }
            >
              <Textarea id="description" rows={4} maxLength={500} readOnly={writing} aria-busy={writing} value={form.description} onChange={(e) => update("description", e.target.value)} aria-invalid={!!err("description")} className={cn(err("description") && invalidClass)} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <fieldset className="space-y-2">
            <legend className="mb-2 text-body font-semibold">How will people prove their progress?</legend>
            {PROOF_OPTIONS.map((p) => (
              <button
                key={p.value}
                type="button"
                aria-pressed={form.verificationMethod === p.value}
                onClick={() => update("verificationMethod", p.value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors",
                  form.verificationMethod === p.value ? "border-brand bg-brand-subtle" : "border-stroke-2 hover:bg-surface-hover"
                )}
              >
                <span>
                  <span className="block text-body font-semibold">{p.label}</span>
                  <span className="block text-body text-fg-3">{p.desc}</span>
                </span>
                {form.verificationMethod === p.value && <Check className="h-5 w-5 text-brand-fg" />}
              </button>
            ))}
            {err("verificationMethod") && <p role="alert" className="text-caption font-semibold text-danger">{err("verificationMethod")}</p>}
          </fieldset>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="text-body font-semibold">How long does it run?</legend>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DURATION_OPTIONS.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    aria-pressed={form.durationMonths === d.value}
                    onClick={() => update("durationMonths", d.value)}
                    className={cn(
                      "rounded-xl border p-3 text-body transition-colors",
                      form.durationMonths === d.value ? "border-brand bg-brand-subtle font-semibold text-brand-fg" : "border-stroke-2 hover:bg-surface-hover"
                    )}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="stake" label="Stake per person ($)" hint={`Between $${LIMITS.stakeMin} and $${LIMITS.stakeMax.toLocaleString()}.`} error={err("stakeAmount")}>
                <Input id="stake" type="number" inputMode="decimal" min={LIMITS.stakeMin} max={LIMITS.stakeMax} step="1" value={Number.isNaN(form.stakeAmount) ? "" : form.stakeAmount} onChange={(e) => update("stakeAmount", e.target.valueAsNumber)} aria-invalid={!!err("stakeAmount")} className={cn(err("stakeAmount") && invalidClass)} />
              </Field>
              <Field id="people" label="Most people allowed" hint={`Between ${LIMITS.peopleMin} and ${LIMITS.peopleMax}.`} error={err("maxParticipants")}>
                <Input id="people" type="number" inputMode="numeric" min={LIMITS.peopleMin} max={LIMITS.peopleMax} step="1" value={Number.isNaN(form.maxParticipants) ? "" : form.maxParticipants} onChange={(e) => update("maxParticipants", e.target.valueAsNumber)} aria-invalid={!!err("maxParticipants")} className={cn(err("maxParticipants") && invalidClass)} />
              </Field>
            </div>
            <div className="rounded-xl bg-surface-2 p-4 text-body">
              <div className="flex justify-between"><span className="text-fg-2">Pool if everyone joins</span><span className="font-bold">{money(pool)}</span></div>
              <div className="flex justify-between"><span className="text-fg-2">Pledge fee (10%)</span><span>−{money(pool * 0.1)}</span></div>
              <div className="mt-2 flex justify-between border-t border-stroke-2 pt-2"><span className="font-semibold">Split by the people who finish</span><span className="font-bold text-success">{money(pool * 0.9)}</span></div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-body font-semibold">Milestones</p>
              <Button type="button" variant="outline" size="sm" onClick={draftWithAi} disabled={drafting}>
                {drafting ? <Loader2 className="animate-spin" /> : <Sparkles />}
                Draft with AI
              </Button>
            </div>
            {err("milestones") && <p role="alert" className="text-caption font-semibold text-danger">{err("milestones")}</p>}
            {milestones.map((m, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-stroke-2 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-body font-bold">Milestone {i + 1}</span>
                  {milestones.length > 1 && (
                    <button type="button" aria-label={`Remove milestone ${i + 1}`} onClick={() => setMilestones((ms) => ms.filter((_, j) => j !== i))} className="rounded-full p-1.5 text-fg-3 hover:bg-surface-hover hover:text-danger">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <Field id={`m${i}-title`} label="Title" error={err(`milestones.${i}.title`)}>
                  <Input id={`m${i}-title`} maxLength={60} value={m.title} onChange={(e) => updateMilestone(i, { title: e.target.value })} className={cn(err(`milestones.${i}.title`) && invalidClass)} />
                </Field>
                <Field id={`m${i}-desc`} label="What to prove" hint="For example, “A Strava screenshot of a 5 km run”." error={err(`milestones.${i}.description`)}>
                  <Textarea id={`m${i}-desc`} rows={2} maxLength={300} value={m.description} onChange={(e) => updateMilestone(i, { description: e.target.value })} className={cn(err(`milestones.${i}.description`) && invalidClass)} />
                </Field>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field id={`m${i}-value`} label="Target (optional)" error={err(`milestones.${i}.targetValue`)}>
                    <Input id={`m${i}-value`} type="number" inputMode="decimal" value={m.targetValue ?? ""} onChange={(e) => updateMilestone(i, { targetValue: e.target.value === "" ? undefined : e.target.valueAsNumber })} className={cn(err(`milestones.${i}.targetValue`) && invalidClass)} />
                  </Field>
                  <Field id={`m${i}-unit`} label="Unit" error={err(`milestones.${i}.targetUnit`)}>
                    <Input id={`m${i}-unit`} maxLength={15} placeholder="km" value={m.targetUnit ?? ""} onChange={(e) => updateMilestone(i, { targetUnit: e.target.value })} className={cn(err(`milestones.${i}.targetUnit`) && invalidClass)} />
                  </Field>
                  <Field id={`m${i}-date`} label="Deadline" error={err(`milestones.${i}.deadline`)}>
                    <Input id={`m${i}-date`} type="date" value={toDateInput(m.deadline)} onChange={(e) => updateMilestone(i, { deadline: new Date(`${e.target.value}T23:59:00`) })} className={cn(err(`milestones.${i}.deadline`) && invalidClass)} />
                  </Field>
                </div>
              </div>
            ))}
            {milestones.length < LIMITS.milestonesMax && (
              <Button type="button" variant="outline" className="w-full" onClick={() => setMilestones((ms) => [...ms, { title: "", description: "", deadline: addMonths(new Date(), ms.length + 1) }])}>
                <Plus /> Add a milestone
              </Button>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <p className="text-title-3 font-bold">{form.name}</p>
              <p className="text-body text-fg-2">{form.description}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-body sm:grid-cols-3">
              {[
                ["Length", `${form.durationMonths} months`],
                ["Stake", `${money(form.stakeAmount)} each`],
                ["People", `Up to ${form.maxParticipants}`],
                ["Proof", PROOF_OPTIONS.find((p) => p.value === form.verificationMethod)?.label ?? ""],
                ["Milestones", String(milestones.length)],
                ["Pool if full", money(pool)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-surface-2 p-3">
                  <dt className="text-caption text-fg-3">{k}</dt>
                  <dd className="font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <ol className="space-y-1 text-body">
              {milestones.map((m, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span>{i + 1}. {m.title}</span>
                  <span className="text-fg-3">{toDateInput(m.deadline)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-between">
        <Button type="button" variant="outline" onClick={() => { setErrors({}); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0 || saving}>
          <ChevronLeft /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={next} disabled={checking || writing}>
            {checking ? <><Loader2 className="animate-spin" /> Checking</> : <>Next <ChevronRight /></>}
          </Button>
        ) : (
          <Button type="button" onClick={submit} disabled={saving}>
            {saving ? <><Loader2 className="animate-spin" /> Creating</> : "Create challenge"}
          </Button>
        )}
      </div>
    </div>
  );
}

function Created({ id, inviteLink, name, stake }: { id: string; inviteLink: string; name: string; stake: number }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-on-brand">
        <Check className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-display text-title-2 font-bold">{name} is ready</h1>
      <p className="mt-2 text-body-lg text-fg-2">
        Send this link to the people you want in. It starts once at least two of you have paid the {money(stake)} stake.
      </p>
      <div className="mt-6 text-left">
        <InviteLink url={inviteLink} />
      </div>
      <Button asChild size="lg" className="mt-8">
        <Link href={`/challenges/${id}`}>Go to the challenge</Link>
      </Button>
    </div>
  );
}
