import { CheckCircle2, CreditCard, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startStakeCheckout } from "@/lib/actions/payments";
import { isStripeConfigured } from "@/lib/app-url";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount);
}

interface StakeBannerProps {
  challengeId: string;
  challengeStatus: string;
  stakeAmount: number;
  hasPaid: boolean;
  isCreator: boolean;
  paidCount: number;
  stakeParam?: string;
}

/** Tells a participant what they need to do about their stake before the challenge starts. */
export function StakeBanner({
  challengeId,
  challengeStatus,
  stakeAmount,
  hasPaid,
  isCreator,
  paidCount,
  stakeParam,
}: StakeBannerProps) {
  if (challengeStatus !== "DRAFT" && challengeStatus !== "PENDING") return null;

  if (!hasPaid && stakeParam === "paid") {
    return (
      <Banner tone="info" icon={<Info className="h-5 w-5" />} title="Payment received">
        It can take a few seconds to show up here. Refresh the page if your stake still shows as unpaid.
      </Banner>
    );
  }

  if (!hasPaid && !isStripeConfigured()) {
    return (
      <Banner tone="info" icon={<Info className="h-5 w-5" />} title="Payments aren't switched on yet">
        Stakes can be paid once this site is connected to Stripe. Your spot is saved in the meantime.
      </Banner>
    );
  }

  if (!hasPaid) {
    return (
      <Banner
        tone="brand"
        icon={<CreditCard className="h-5 w-5" />}
        title={`Pay your ${formatCurrency(stakeAmount)} stake to lock in your spot`}
        action={
          <form action={startStakeCheckout.bind(null, challengeId)}>
            <Button type="submit">Pay stake</Button>
          </form>
        }
      >
        {stakeParam === "cancelled"
          ? "Checkout was cancelled. You aren't charged until you finish paying."
          : stakeParam === "limited"
          ? "You've opened checkout too many times. Wait an hour, then try again. You haven't been charged."
          : "You'll pay securely with Stripe. Your stake is held until the challenge ends."}
      </Banner>
    );
  }

  if (isCreator && challengeStatus === "DRAFT") {
    return (
      <Banner tone="neutral" icon={<CheckCircle2 className="h-5 w-5 text-success" />} title="Your stake is paid">
        {paidCount < 2
          ? "You can start the challenge once at least one other person has paid. Share the invite link to get people in."
          : "Everyone who's paid is ready."}
      </Banner>
    );
  }

  return (
    <Banner tone="neutral" icon={<CheckCircle2 className="h-5 w-5 text-success" />} title="Your stake is paid">
      {isCreator
        ? "Start the challenge when everyone you invited has paid."
        : "You're all set. The challenge begins when the creator starts it."}
    </Banner>
  );
}

function Banner({
  tone,
  icon,
  title,
  children,
  action,
}: {
  tone: "brand" | "info" | "neutral";
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  const toneClass = {
    brand: "border-brand bg-brand-subtle",
    info: "border-stroke-2 bg-info-subtle",
    neutral: "border-stroke-2 bg-surface-2",
  }[tone];
  return (
    <div className={`flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${toneClass}`} role="status">
      <div className="flex flex-1 items-start gap-3">
        <span className="mt-0.5 shrink-0 text-brand-fg">{icon}</span>
        <div>
          <p className="text-body font-bold text-fg-1">{title}</p>
          <p className="text-body text-fg-2">{children}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
