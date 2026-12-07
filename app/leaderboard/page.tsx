import { getLeaderboard } from "@/lib/actions/users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Medal, Crown, TrendingUp, Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const users = await getLeaderboard(100);

  const ranked = users.map((u, i) => ({
    ...u,
    rank: i + 1,
    winRate:
      u.challengesEntered > 0
        ? Math.round((u.challengesWon / u.challengesEntered) * 100)
        : 0,
  }));

  return (
    <div className="min-h-screen bg-canvas py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-warning-subtle border border-warning text-warning text-sm mb-4">
            <Trophy className="w-4 h-4" />
            Global Rankings
          </div>
          <h1 className="text-4xl font-semibold text-fg-1 mb-2">Leaderboard</h1>
          <p className="text-fg-2">Top challengers by XP and wins</p>
        </div>

        {/* Top 3 Podium */}
        {ranked.length >= 3 && (
          <div className="flex items-end justify-center gap-4 mb-10">
            {/* 2nd */}
            <div className="text-center">
              <div className="relative mx-auto w-16 h-16 mb-3">
                <Avatar className="w-16 h-16 ring-4 ring-gray-400">
                  <AvatarImage src={ranked[1]?.avatarUrl ?? ""} />
                  <AvatarFallback>{ranked[1]?.displayName?.[0] ?? "?"}</AvatarFallback>
                </Avatar>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gray-400 flex items-center justify-center text-black font-semibold text-sm">
                  2
                </div>
              </div>
              <div className="bg-gray-400/10 border border-stroke-1 rounded-lg p-4 w-28 h-28 flex flex-col justify-end">
                <div className="text-sm font-semibold text-fg-1 truncate">{ranked[1]?.displayName ?? "—"}</div>
                <div className="text-xs text-fg-3">{ranked[1]?.xp.toLocaleString()} XP</div>
              </div>
            </div>

            {/* 1st */}
            <div className="text-center -mt-6">
              <Crown className="w-8 h-8 text-warning mx-auto mb-1" />
              <div className="relative mx-auto w-20 h-20 mb-3">
                <Avatar className="w-20 h-20 ring-4 ring-warning">
                  <AvatarImage src={ranked[0]?.avatarUrl ?? ""} />
                  <AvatarFallback>{ranked[0]?.displayName?.[0] ?? "?"}</AvatarFallback>
                </Avatar>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-warning flex items-center justify-center text-black font-semibold text-sm">
                  1
                </div>
              </div>
              <div className="bg-warning-subtle border border-warning rounded-lg p-4 w-32 h-36 flex flex-col justify-end">
                <div className="text-sm font-semibold text-fg-1 truncate">{ranked[0]?.displayName ?? "—"}</div>
                <div className="text-xs text-fg-3">{ranked[0]?.xp.toLocaleString()} XP</div>
                <div className="text-xs text-success mt-1">{formatCurrency(ranked[0]?.totalEarned ?? 0)} earned</div>
              </div>
            </div>

            {/* 3rd */}
            <div className="text-center">
              <div className="relative mx-auto w-16 h-16 mb-3">
                <Avatar className="w-16 h-16 ring-4 ring-warning">
                  <AvatarImage src={ranked[2]?.avatarUrl ?? ""} />
                  <AvatarFallback>{ranked[2]?.displayName?.[0] ?? "?"}</AvatarFallback>
                </Avatar>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-warning flex items-center justify-center text-black font-semibold text-sm">
                  3
                </div>
              </div>
              <div className="bg-warning-subtle border border-warning rounded-lg p-4 w-28 h-24 flex flex-col justify-end">
                <div className="text-sm font-semibold text-fg-1 truncate">{ranked[2]?.displayName ?? "—"}</div>
                <div className="text-xs text-fg-3">{ranked[2]?.xp.toLocaleString()} XP</div>
              </div>
            </div>
          </div>
        )}

        {/* Full Leaderboard Table */}
        <Card className="border-stroke-2 bg-surface">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-fg-1">
              <Medal className="w-5 h-5 text-brand-fg" />
              All Rankings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-stroke-2">
              {ranked.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center gap-4 p-4 hover:bg-surface-hover transition-colors"
                >
                  <div
                    className={`w-8 text-center font-semibold text-sm ${
                      user.rank === 1
                        ? "text-warning"
                        : user.rank === 2
                        ? "text-fg-3"
                        : user.rank === 3
                        ? "text-warning"
                        : "text-fg-3"
                    }`}
                  >
                    {user.rank <= 3 ? (
                      <Medal className="w-5 h-5 mx-auto" />
                    ) : (
                      `#${user.rank}`
                    )}
                  </div>

                  <Avatar className="w-10 h-10">
                    <AvatarImage src={user.avatarUrl ?? ""} />
                    <AvatarFallback>{user.displayName?.[0] ?? "?"}</AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-fg-1">{user.displayName || "Anonymous"}</div>
                    <div className="text-xs text-fg-3">@{user.username || "user"}</div>
                  </div>

                  <div className="hidden sm:flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <div className="text-fg-1 font-semibold">{user.xp.toLocaleString()}</div>
                      <div className="text-fg-3 text-xs">XP</div>
                    </div>
                    <div className="text-center">
                      <div className="text-success font-semibold">{user.challengesWon}</div>
                      <div className="text-fg-3 text-xs">Wins</div>
                    </div>
                    <div className="text-center">
                      <div className="text-brand-fg font-semibold">{user.winRate}%</div>
                      <div className="text-fg-3 text-xs">Win Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-warning font-semibold">{formatCurrency(user.totalEarned)}</div>
                      <div className="text-fg-3 text-xs">Earned</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      Lv. {user.level}
                    </Badge>
                  </div>
                </div>
              ))}

              {ranked.length === 0 && (
                <div className="text-center py-16 text-fg-3">
                  <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No challengers yet. Be the first!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
