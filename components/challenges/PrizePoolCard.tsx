import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Users, DollarSign, TrendingUp, Clock } from "lucide-react";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";

interface PrizePoolCardProps {
  prizePool: number;
  stakeAmount: number;
  participantCount: number;
  maxParticipants: number;
  winnersCount?: number;
  platformFeePercent?: number;
  endsAt?: Date | null;
  userStake?: number;
  status: string;
}

export default function PrizePoolCard({
  prizePool,
  stakeAmount,
  participantCount,
  maxParticipants,
  winnersCount,
  platformFeePercent = 10,
  endsAt,
  userStake,
  status,
}: PrizePoolCardProps) {
  const netPool = prizePool * (1 - platformFeePercent / 100);
  const estimatedPayout = winnersCount && winnersCount > 0
    ? netPool / winnersCount
    : netPool / Math.max(1, participantCount);

  return (
    <Card className="bg-surface-2 border-brand to-transparent sticky top-4">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-fg-1">
          <Trophy className="w-5 h-5 text-brand-fg" />
          Prize Pool
          {status === "ACTIVE" && (
            <Badge variant="success" className="ml-auto text-xs">Live</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total Pool */}
        <div className="bg-surface-2 text-center py-4 rounded-lg to-transparent border border-stroke-2">
          <div className="font-display text-title-1 font-semibold text-fg-1">
            {formatCurrency(prizePool)}
          </div>
          <div className="text-xs text-fg-3 mt-1">Total Prize Pool</div>
        </div>

        {/* Breakdown */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-fg-2">Platform fee ({platformFeePercent}%)</span>
            <span className="text-danger">-{formatCurrency(prizePool * platformFeePercent / 100)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-fg-2">Net to winners</span>
            <span className="text-success font-semibold">{formatCurrency(netPool)}</span>
          </div>
          {participantCount > 0 && (
            <div className="flex justify-between border-t border-stroke-2 pt-2">
              <span className="text-fg-2">Est. per winner</span>
              <span className="text-brand-fg font-semibold">{formatCurrency(estimatedPayout)}</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-2.5 rounded-lg bg-surface border border-stroke-2">
            <Users className="w-4 h-4 text-brand-fg mx-auto mb-1" />
            <div className="text-lg font-semibold text-fg-1">{participantCount}</div>
            <div className="text-xs text-fg-3">of {maxParticipants}</div>
          </div>
          <div className="text-center p-2.5 rounded-lg bg-surface border border-stroke-2">
            <DollarSign className="w-4 h-4 text-success mx-auto mb-1" />
            <div className="text-lg font-semibold text-fg-1">{formatCurrency(stakeAmount)}</div>
            <div className="text-xs text-fg-3">per person</div>
          </div>
        </div>

        {/* Spots remaining */}
        <div>
          <div className="flex justify-between text-xs text-fg-3 mb-1.5">
            <span>Spots filled</span>
            <span>{participantCount}/{maxParticipants}</span>
          </div>
          <Progress value={(participantCount / maxParticipants) * 100} className="h-1.5" />
        </div>

        {/* Time remaining */}
        {endsAt && status === "ACTIVE" && (
          <div className="flex items-center gap-2 text-sm text-fg-2">
            <Clock className="w-4 h-4 text-brand-fg" />
            <span>Ends {formatRelativeTime(endsAt)}</span>
          </div>
        )}

        {/* User's stake */}
        {userStake && (
          <div className="p-3 rounded-lg bg-brand-subtle border border-brand text-center">
            <div className="text-xs text-fg-3">Your stake</div>
            <div className="text-lg font-semibold text-brand-fg">{formatCurrency(userStake)}</div>
            <div className="text-xs text-fg-3 mt-0.5">
              {estimatedPayout > userStake
                ? `+${formatCurrency(estimatedPayout - userStake)} potential gain`
                : "At risk"}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
