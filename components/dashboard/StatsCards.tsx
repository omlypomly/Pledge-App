import { Card, CardContent } from "@/components/ui/card";
import { Trophy, DollarSign, Flame, TrendingUp, Target, Zap } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      icon: Trophy,
      label: "Active Challenges",
      value: stats.activeChallenges,
      color: "text-brand-fg",
      bg: "",
      border: "border-stroke-2",
    },
    {
      icon: DollarSign,
      label: "Total Earned",
      value: formatCurrency(stats.totalEarned),
      color: "text-success",
      bg: "",
      border: "border-stroke-2",
    },
    {
      icon: Flame,
      label: "Current Streak",
      value: `${stats.currentStreak} days`,
      color: "text-warning",
      bg: "",
      border: "border-stroke-2",
    },
    {
      icon: TrendingUp,
      label: "Win Rate",
      value: `${stats.winRate}%`,
      color: "text-warning",
      bg: "",
      border: "border-stroke-2",
    },
    {
      icon: Target,
      label: "Challenges Won",
      value: stats.challengesWon,
      color: "text-info",
      bg: "",
      border: "border-stroke-2",
    },
    {
      icon: Zap,
      label: "XP",
      value: `${stats.xp.toLocaleString()} (Lv.${stats.level})`,
      color: "text-fg-2",
      bg: "",
      border: "border-stroke-2",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {cards.map((card) => (
        <Card key={card.label} className={`border ${card.border} bg-surface-2 ${card.bg}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div className="text-title-3 font-semibold text-fg-1">{card.value}</div>
            <div className="text-xs text-fg-3 mt-0.5">{card.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
