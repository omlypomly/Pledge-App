import { Badge } from "@/components/ui/badge";
import { Trophy, Flame, Crown, Star, Zap, Heart, DollarSign, Users, Rocket, Handshake } from "lucide-react";

const BADGE_CONFIG = {
  PERFECT_CHALLENGER: {
    icon: Trophy,
    label: "Perfect Challenger",
    desc: "Completed all milestones without missing one",
    color: "text-info",
    bg: "bg-info-subtle",
    border: "border-info",
  },
  COMEBACK_KING: {
    icon: Crown,
    label: "Comeback King",
    desc: "Won after being on the edge of elimination",
    color: "text-warning",
    bg: "bg-warning-subtle",
    border: "border-warning",
  },
  LAST_SURVIVOR: {
    icon: Zap,
    label: "Last Survivor",
    desc: "Only winner in a challenge",
    color: "text-warning",
    bg: "bg-warning-subtle",
    border: "border-warning",
  },
  CONSISTENCY_MASTER: {
    icon: Flame,
    label: "Consistency Master",
    desc: "Maintained a 10+ day streak",
    color: "text-warning",
    bg: "bg-warning-subtle",
    border: "border-warning",
  },
  FIRST_WIN: {
    icon: Star,
    label: "First Win",
    desc: "Won your first challenge",
    color: "text-warning",
    bg: "bg-warning-subtle",
    border: "border-warning",
  },
  SOCIAL_BUTTERFLY: {
    icon: Users,
    label: "Social Butterfly",
    desc: "Joined 5 or more challenges",
    color: "text-fg-2",
    bg: "bg-surface-3",
    border: "border-stroke-2",
  },
  HIGH_ROLLER: {
    icon: DollarSign,
    label: "High Roller",
    desc: "Staked over $500 in challenges",
    color: "text-success",
    bg: "bg-success-subtle",
    border: "border-success",
  },
  STREAK_MASTER: {
    icon: Flame,
    label: "Streak Master",
    desc: "Reached a 30-day streak",
    color: "text-brand-fg",
    bg: "bg-brand-subtle",
    border: "border-brand",
  },
  EARLY_ADOPTER: {
    icon: Rocket,
    label: "Early Adopter",
    desc: "Joined Pledge. in the first month",
    color: "text-info",
    bg: "bg-info-subtle",
    border: "border-info",
  },
  REFERRAL_KING: {
    icon: Handshake,
    label: "Referral King",
    desc: "Invited 5 or more friends",
    color: "text-success",
    bg: "bg-success-subtle",
    border: "border-success",
  },
};

interface BadgeShowcaseProps {
  earnedBadges: string[];
  showAll?: boolean;
}

export default function BadgeShowcase({ earnedBadges, showAll = false }: BadgeShowcaseProps) {
  const badges = Object.entries(BADGE_CONFIG);
  const displayed = showAll ? badges : badges.filter(([key]) => earnedBadges.includes(key));

  if (displayed.length === 0 && !showAll) {
    return (
      <div className="text-center py-6 text-fg-3 text-sm">
        No badges yet — complete challenges to earn them
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {badges.map(([key, config]) => {
        const earned = earnedBadges.includes(key);
        const Icon = config.icon;

        if (!showAll && !earned) return null;

        return (
          <div
            key={key}
            className={`p-3 rounded-xl border transition-all ${
              earned
                ? `${config.bg} ${config.border}`
                : "bg-surface border-stroke-2 opacity-40 grayscale"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center mb-2`}>
              <Icon className={`w-4 h-4 ${earned ? config.color : "text-fg-3"}`} />
            </div>
            <div className={`text-sm font-semibold ${earned ? "text-fg-1" : "text-fg-3"}`}>
              {config.label}
            </div>
            <div className="text-xs text-fg-3 mt-0.5">{config.desc}</div>
          </div>
        );
      })}
    </div>
  );
}
