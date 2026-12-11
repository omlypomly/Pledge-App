import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getChallengeById, startChallenge } from "@/lib/actions/challenges";
import { StakeBanner } from "@/components/challenges/StakeBanner";
import { InviteLink } from "@/components/challenges/InviteLink";
import { getAppUrl } from "@/lib/app-url";
import { requireOnboardedUser } from "@/lib/onboarding";
import VotingCard from "@/components/challenges/VotingCard";
import { getSubmissionsForVoting } from "@/lib/actions/submissions";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Trophy,
  DollarSign,
  Clock,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  Circle,
  Upload,
  Play,
  Shield,
  Zap,
  MessageSquare,
  Target,
  TrendingUp,
  AlertCircle,
  ChevronLeft,
} from "lucide-react";
import { differenceInDays, format, formatDistanceToNow } from "date-fns";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "default" | "success" | "destructive" | "warning" | "secondary" | "outline" | "info" }> = {
    DRAFT: { label: "Draft", variant: "secondary" },
    PENDING: { label: "Pending Start", variant: "warning" },
    ACTIVE: { label: "Active", variant: "success" },
    COMPLETED: { label: "Completed", variant: "info" },
    CANCELLED: { label: "Cancelled", variant: "destructive" },
  };
  const config = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

function ParticipantStatusIcon({ status }: { status: string }) {
  if (status === "ACTIVE" || status === "WINNER") {
    return <span className="text-success text-xs">🟢</span>;
  }
  if (status === "ELIMINATED") {
    return <span className="text-danger text-xs">🔴</span>;
  }
  return <span className="text-warning text-xs">🟡</span>;
}

function MilestoneStatusIcon({ status }: { status: string }) {
  switch (status) {
    case "COMPLETED":
      return <CheckCircle2 className="w-5 h-5 text-success" />;
    case "FAILED":
      return <XCircle className="w-5 h-5 text-danger" />;
    case "ACTIVE":
      return <Circle className="w-5 h-5 text-brand-fg animate-pulse" />;
    default:
      return <Circle className="w-5 h-5 text-fg-disabled" />;
  }
}

export const dynamic = "force-dynamic";

export default async function ChallengePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ stake?: string }>;
}) {
  const { id } = await params;
  const { stake: stakeParam } = await searchParams;
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const dbUser = await requireOnboardedUser(`/challenges/${id}`);
  const appUrl = await getAppUrl();
  const challenge = await getChallengeById(id);

  if (!challenge) notFound();

  const isCreator = dbUser && challenge.creatorId === dbUser.id;
  const myParticipant = dbUser
    ? challenge.participants.find((p) => p.userId === dbUser.id)
    : null;
  const isActiveParticipant =
    myParticipant?.status === "ACTIVE" || myParticipant?.status === "WINNER";

  const now = new Date();
  const daysLeft = challenge.endsAt
    ? Math.max(0, differenceInDays(new Date(challenge.endsAt), now))
    : null;

  const activeMilestone = challenge.milestones.find(
    (m) => m.status === "ACTIVE"
  );
  const nextMilestone =
    activeMilestone ??
    challenge.milestones.find((m) => m.status === "PENDING");

  const platformFeeAmount = (challenge.prizePool * challenge.platformFeePercent) / 100;
  const netPool = challenge.prizePool - platformFeeAmount;
  const activeWinners = challenge.participants.filter(
    (p) => p.status === "ACTIVE" || p.status === "WINNER"
  ).length;
  const estimatedPayout =
    isActiveParticipant && activeWinners > 0
      ? netPool / activeWinners
      : 0;

  // Check-ins from other people that are waiting on this user's vote.
  const votesNeeded =
    challenge.status === "ACTIVE" && myParticipant?.status === "ACTIVE"
      ? await getSubmissionsForVoting(id)
      : [];

  // Fetch recent chat messages for activity feed
  const chatMessages = await prisma.chatMessage.findMany({
    where: { challengeId: id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      user: { select: { displayName: true, avatarUrl: true, username: true } },
    },
  });

  return (
    <div className="min-h-screen bg-canvas text-fg-1">
      {/* Cover / Header */}
      <div className="relative">
        <div className="bg-surface-2 h-48 sm:h-64 w-full overflow-hidden">
          {challenge.coverImageUrl ? (
            <Image
              src={challenge.coverImageUrl}
              alt={challenge.name}
              fill
              className="object-cover opacity-40"
              priority
            />
          ) : (
            <div className="bg-surface-2 absolute inset-0" />
          )}
          <div className="bg-surface-2 absolute inset-0 via-transparent to-transparent" />
        </div>

        <div className="absolute left-0 right-0 top-0 p-4 sm:px-8">
          <div className="max-w-7xl mx-auto">
            <Link href="/challenges" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-body font-semibold text-fg-2 hover:bg-surface-hover hover:text-fg-1">
              <ChevronLeft className="h-4 w-4" /> My challenges
            </Link>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <StatusBadge status={challenge.status} />
                  {myParticipant && (
                    <Badge variant="outline" className="border-brand text-brand-fg">
                      You&apos;re In
                    </Badge>
                  )}
                </div>
                <h1 className="text-2xl sm:text-4xl font-bold text-fg-1 drop-shadow-lg">
                  {challenge.name}
                </h1>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {isCreator && challenge.status === "PENDING" && (
                  <form
                    action={async () => {
                      "use server";
                      await startChallenge(id);
                    }}
                  >
                    <Button
                      type="submit"
                     
                      size="lg"
                    >
                      <Play className="w-4 h-4" />
                      Start Challenge
                    </Button>
                  </form>
                )}
                {isActiveParticipant && nextMilestone && (
                  <Button size="lg" asChild>
                    <Link href={`/challenges/${id}/submit`}>
                      <Upload className="w-4 h-4" />
                      Submit Proof
                    </Link>
                  </Button>
                )}
                {!myParticipant && challenge.status === "PENDING" && (
                  <Button size="lg" asChild>
                    <Link href={`/challenges/join/${challenge.inviteCode}`}>
                      Join Challenge
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {myParticipant && (
          <div className="mb-6">
            <StakeBanner
              challengeId={id}
              challengeStatus={challenge.status}
              stakeAmount={myParticipant.stakeAmount}
              hasPaid={Boolean(myParticipant.depositedAt)}
              isCreator={Boolean(isCreator)}
              paidCount={challenge.participants.filter((p) => p.depositedAt).length}
              stakeParam={stakeParam}
            />
          </div>
        )}
        {myParticipant && (challenge.status === "DRAFT" || challenge.status === "PENDING") && (
          <section className="mb-6 rounded-xl border border-stroke-2 bg-surface p-4">
            <h2 className="text-body font-bold text-fg-1">Invite people</h2>
            <p className="mb-3 text-body text-fg-2">Anyone with this link can join and pay the same stake.</p>
            <InviteLink url={`${appUrl}/challenges/join/${challenge.inviteCode}`} />
          </section>
        )}
        {votesNeeded.length > 0 && (
          <section id="votes" className="mb-8 scroll-mt-6">
            <h2 className="text-subtitle font-bold">Needs your vote</h2>
            <p className="mb-4 text-body text-fg-3">
              The AI wasn&apos;t sure about these check-ins. Look at the proof and decide whether it counts.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {votesNeeded.map((submission) => (
                <VotingCard key={submission.id} submission={submission} />
              ))}
            </div>
          </section>
        )}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main content with tabs */}
          <div className="xl:col-span-2">
            {/* Quick stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              <div className="rounded-lg bg-surface border border-stroke-2 p-4 text-center">
                <p className="text-2xl font-semibold text-brand-fg">
                  {formatCurrency(challenge.prizePool)}
                </p>
                <p className="text-xs text-fg-3 mt-1">Prize Pool</p>
              </div>
              <div className="rounded-lg bg-surface border border-stroke-2 p-4 text-center">
                <p className="text-2xl font-semibold text-fg-1">
                  {challenge._count.participants}
                </p>
                <p className="text-xs text-fg-3 mt-1">Participants</p>
              </div>
              <div className="rounded-lg bg-surface border border-stroke-2 p-4 text-center">
                <p className="text-2xl font-semibold text-fg-1">
                  {daysLeft !== null ? `${daysLeft}d` : "—"}
                </p>
                <p className="text-xs text-fg-3 mt-1">Days Left</p>
              </div>
              <div className="rounded-lg bg-surface border border-stroke-2 p-4 text-center">
                <p className="text-2xl font-semibold text-fg-1">
                  {challenge.milestones.length}
                </p>
                <p className="text-xs text-fg-3 mt-1">Milestones</p>
              </div>
            </div>

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="w-full flex gap-1 h-auto p-1 bg-surface border border-stroke-2 rounded-lg mb-6 overflow-x-auto">
                <TabsTrigger value="overview" className="flex-1 min-w-fit">Overview</TabsTrigger>
                <TabsTrigger value="milestones" className="flex-1 min-w-fit">Milestones</TabsTrigger>
                <TabsTrigger value="participants" className="flex-1 min-w-fit">Participants</TabsTrigger>
                <TabsTrigger value="activity" className="flex-1 min-w-fit">Activity</TabsTrigger>
                <TabsTrigger value="chat" className="flex-1 min-w-fit">
                  Chat
                  {challenge._count.chatMessages > 0 && (
                    <Badge variant="secondary" className="ml-1 h-4 text-[9px] px-1">
                      {challenge._count.chatMessages}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                <Card className="border-stroke-2 bg-surface">
                  <CardHeader>
                    <CardTitle className="text-base">About this Challenge</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-fg-2 leading-relaxed text-sm">
                      {challenge.description}
                    </p>
                    {challenge.customRules && (
                      <div className="p-4 rounded-lg bg-warning-subtle border border-stroke-2">
                        <p className="text-xs font-semibold text-warning mb-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Custom Rules
                        </p>
                        <p className="text-sm text-fg-2">
                          {challenge.customRules}
                        </p>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <p className="text-xs text-fg-3 mb-1">Goal Type</p>
                        <p className="text-sm text-fg-1 font-medium">
                          {challenge.goalType.replace(/_/g, " ")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-fg-3 mb-1">Verification</p>
                        <p className="text-sm text-fg-1 font-medium flex items-center gap-1">
                          <Shield className="w-3 h-3 text-brand-fg" />
                          {challenge.verificationMethod.replace(/_/g, " ")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-fg-3 mb-1">Stake Amount</p>
                        <p className="text-sm text-success font-semibold">
                          {formatCurrency(challenge.stakeAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-fg-3 mb-1">Duration</p>
                        <p className="text-sm text-fg-1 font-medium">
                          {challenge.durationMonths} month
                          {challenge.durationMonths !== 1 ? "s" : ""}
                        </p>
                      </div>
                      {challenge.startsAt && (
                        <div>
                          <p className="text-xs text-fg-3 mb-1">Started</p>
                          <p className="text-sm text-fg-1 font-medium">
                            {format(new Date(challenge.startsAt), "MMM d, yyyy")}
                          </p>
                        </div>
                      )}
                      {challenge.endsAt && (
                        <div>
                          <p className="text-xs text-fg-3 mb-1">Ends</p>
                          <p className="text-sm text-fg-1 font-medium">
                            {format(new Date(challenge.endsAt), "MMM d, yyyy")}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Creator info */}
                <Card className="border-stroke-2 bg-surface">
                  <CardContent className="p-4 flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={challenge.creator.avatarUrl ?? undefined} />
                      <AvatarFallback>
                        {challenge.creator.displayName?.[0] ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs text-fg-3 mb-0.5">Created by</p>
                      <p className="text-sm font-semibold text-fg-1">
                        {challenge.creator.displayName ?? challenge.creator.username ?? "Unknown"}
                      </p>
                      {challenge.creator.username && (
                        <p className="text-xs text-fg-3">
                          @{challenge.creator.username}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Participants summary */}
                <Card className="border-stroke-2 bg-surface">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Participants</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {challenge.participants.slice(0, 8).map((participant) => (
                      <div
                        key={participant.id}
                        className="flex items-center gap-3 py-1.5"
                      >
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={participant.user.avatarUrl ?? undefined} />
                          <AvatarFallback className="text-xs">
                            {participant.user.displayName?.[0] ?? "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-fg-1 truncate">
                            {participant.user.displayName ?? participant.user.username ?? "Unknown"}
                          </p>
                        </div>
                        <ParticipantStatusIcon status={participant.status} />
                        <Badge
                          variant={
                            participant.status === "ACTIVE" || participant.status === "WINNER"
                              ? "success"
                              : participant.status === "ELIMINATED"
                              ? "destructive"
                              : "secondary"
                          }
                          className="text-[10px]"
                        >
                          {participant.status === "WINNER" ? "Winner" : participant.status}
                        </Badge>
                      </div>
                    ))}
                    {challenge.participants.length > 8 && (
                      <p className="text-xs text-fg-3 text-center pt-1">
                        +{challenge.participants.length - 8} more participants
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Milestones Tab */}
              <TabsContent value="milestones" className="space-y-4">
                <div className="relative">
                  <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-surface-3" />
                  <div className="space-y-4">
                    {challenge.milestones.map((milestone, idx) => {
                      const isPast = new Date(milestone.deadline) < now;
                      const isCurrentMilestone = milestone.status === "ACTIVE";
                      const mySubmission = milestone.submissions?.[0];
                      const canSubmit =
                        isActiveParticipant &&
                        (isCurrentMilestone || milestone.status === "PENDING") &&
                        !mySubmission;

                      return (
                        <div key={milestone.id} className="flex gap-4">
                          <div className="flex flex-col items-center z-10">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                                milestone.status === "COMPLETED"
                                  ? "bg-success-subtle border-success"
                                  : milestone.status === "ACTIVE"
                                  ? "bg-brand-subtle border-brand"
                                  : milestone.status === "FAILED"
                                  ? "bg-danger-subtle border-danger"
                                  : "bg-surface border-stroke-1"
                              }`}
                            >
                              <MilestoneStatusIcon status={milestone.status} />
                            </div>
                          </div>
                          <Card
                            className={`flex-1 border-stroke-2 bg-surface mb-0 ${
                              isCurrentMilestone
                                ? "border-brand shadow-8"
                                : ""
                            }`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between gap-3 mb-2">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-semibold text-fg-3">
                                      #{idx + 1}
                                    </span>
                                    <h3 className="font-bold text-fg-1 text-sm">
                                      {milestone.title}
                                    </h3>
                                    {isCurrentMilestone && (
                                      <Badge variant="default" className="text-[10px]">
                                        Current
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-xs text-fg-3">
                                    {milestone.description}
                                  </p>
                                </div>
                                {canSubmit && (
                                  <Button size="sm" asChild className="shrink-0">
                                    <Link href={`/challenges/${id}/submit?milestone=${milestone.id}`}>
                                      <Upload className="w-3 h-3" />
                                      Submit Proof
                                    </Link>
                                  </Button>
                                )}
                              </div>

                              {mySubmission && (
                                <div
                                  className={`mt-2 p-2 rounded-lg text-xs flex items-center gap-2 ${
                                    mySubmission.status === "APPROVED"
                                      ? "bg-success-subtle text-success"
                                      : mySubmission.status === "REJECTED"
                                      ? "bg-danger-subtle text-danger"
                                      : "bg-brand-subtle text-brand-fg"
                                  }`}
                                >
                                  {mySubmission.status === "APPROVED" ? (
                                    <CheckCircle2 className="w-3 h-3" />
                                  ) : mySubmission.status === "REJECTED" ? (
                                    <XCircle className="w-3 h-3" />
                                  ) : (
                                    <Clock className="w-3 h-3 animate-pulse" />
                                  )}
                                  <span>
                                    Your submission:{" "}
                                    <strong>{mySubmission.status.replace(/_/g, " ")}</strong>
                                    {mySubmission.aiConfidence !== null &&
                                      mySubmission.aiConfidence !== undefined && (
                                        <span className="ml-1 opacity-70">
                                          (AI confidence: {Math.round(mySubmission.aiConfidence)}%)
                                        </span>
                                      )}
                                  </span>
                                </div>
                              )}

                              <div className="flex items-center justify-between mt-3 pt-3 border-t border-stroke-2">
                                <div className="flex items-center gap-3 text-xs text-fg-3">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {format(new Date(milestone.deadline), "MMM d, yyyy")}
                                    {isPast && milestone.status !== "COMPLETED" && (
                                      <span className="text-danger ml-1">• Overdue</span>
                                    )}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-fg-3">
                                  <span className="text-success">
                                    {milestone.completedCount} completed
                                  </span>
                                  {milestone.failedCount > 0 && (
                                    <span className="text-danger">
                                      {milestone.failedCount} failed
                                    </span>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </TabsContent>

              {/* Participants Tab */}
              <TabsContent value="participants" className="space-y-3">
                {challenge.participants.map((participant) => {
                  const winProb = participant.winProbability ?? null;
                  const submissionCount = 0; // would need to join
                  return (
                    <Card
                      key={participant.id}
                      className="border-stroke-2 bg-surface"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="w-10 h-10">
                            <AvatarImage
                              src={participant.user.avatarUrl ?? undefined}
                            />
                            <AvatarFallback>
                              {participant.user.displayName?.[0] ?? "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-fg-1 text-sm truncate">
                                {participant.user.displayName ??
                                  participant.user.username ??
                                  "Unknown"}
                              </p>
                              <ParticipantStatusIcon status={participant.status} />
                              <Badge
                                variant={
                                  participant.status === "ACTIVE" || participant.status === "WINNER"
                                    ? "success"
                                    : participant.status === "ELIMINATED"
                                    ? "destructive"
                                    : "secondary"
                                }
                                className="text-[10px]"
                              >
                                {participant.status}
                              </Badge>
                            </div>
                            {winProb !== null && (
                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] text-fg-3">
                                  <span>Win probability</span>
                                  <span>{Math.round(winProb * 100)}%</span>
                                </div>
                                <Progress
                                  value={winProb * 100}
                                  className="h-1.5"
                                />
                              </div>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs text-fg-3">Level</p>
                            <p className="text-sm font-semibold text-brand-fg">
                              {participant.user.level}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </TabsContent>

              {/* Activity Tab */}
              <TabsContent value="activity" className="space-y-3">
                {chatMessages.filter((m) => m.isSystem).length === 0 ? (
                  <Card className="border-stroke-2 bg-surface">
                    <CardContent className="py-12 text-center">
                      <Zap className="w-8 h-8 text-fg-disabled mx-auto mb-3" />
                      <p className="text-fg-3 text-sm">No activity yet</p>
                    </CardContent>
                  </Card>
                ) : (
                  chatMessages
                    .filter((m) => m.isSystem)
                    .map((message) => (
                      <div
                        key={message.id}
                        className="flex items-start gap-3 p-4 rounded-lg bg-surface border border-stroke-2"
                      >
                        <div className="w-8 h-8 rounded-full bg-brand-subtle flex items-center justify-center shrink-0">
                          <Zap className="w-3.5 h-3.5 text-brand-fg" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-fg-1 leading-snug">
                            {message.content}
                          </p>
                          <p className="text-[10px] text-fg-3 mt-1">
                            {formatDistanceToNow(new Date(message.createdAt), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                    ))
                )}
              </TabsContent>

              {/* Chat Tab */}
              <TabsContent value="chat">
                <Card className="border-stroke-2 bg-surface">
                  <CardContent className="p-4 space-y-4">
                    <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
                      {chatMessages.length === 0 ? (
                        <div className="py-12 text-center">
                          <MessageSquare className="w-8 h-8 text-fg-disabled mx-auto mb-3" />
                          <p className="text-fg-3 text-sm">
                            No messages yet. Start the conversation!
                          </p>
                        </div>
                      ) : (
                        [...chatMessages].reverse().map((message) => (
                          <div
                            key={message.id}
                            className={`flex items-start gap-3 ${
                              message.isSystem ? "opacity-60" : ""
                            }`}
                          >
                            <Avatar className="w-7 h-7 shrink-0">
                              <AvatarImage
                                src={message.user.avatarUrl ?? undefined}
                              />
                              <AvatarFallback className="text-[10px]">
                                {message.user.displayName?.[0] ?? "?"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-baseline gap-2 mb-0.5">
                                <span className="text-xs font-semibold text-fg-1">
                                  {message.isSystem
                                    ? "System"
                                    : (message.user.displayName ??
                                      message.user.username ??
                                      "Unknown")}
                                </span>
                                <span className="text-[10px] text-fg-3">
                                  {formatDistanceToNow(
                                    new Date(message.createdAt),
                                    { addSuffix: true }
                                  )}
                                </span>
                              </div>
                              <p className="text-sm text-fg-2 leading-snug">
                                {message.content}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {myParticipant && (
                      <div className="pt-3 border-t border-stroke-2">
                        <p className="text-xs text-fg-3 text-center">
                          Chat is available in the full view
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right sticky column — Prize Pool Card */}
          <div className="space-y-4">
            <div className="sticky top-6 space-y-4">
              <Card className="border-brand">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <DollarSign className="w-4 h-4 text-brand-fg" />
                    Prize Pool
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center py-4">
                    <p className="text-5xl font-semibold text-fg-1">
                      {formatCurrency(challenge.prizePool)}
                    </p>
                    <p className="text-sm text-fg-3 mt-1">total pool</p>
                  </div>

                  <div className="space-y-3 py-3 border-t border-stroke-2">
                    {myParticipant && (
                      <div className="flex justify-between text-sm">
                        <span className="text-fg-3">Your stake</span>
                        <span className="font-semibold text-fg-1">
                          {formatCurrency(myParticipant.stakeAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-fg-3">Active survivors</span>
                      <span className="font-semibold text-fg-1">
                        {activeWinners}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-fg-3">Platform fee</span>
                      <span className="font-semibold text-fg-1">
                        {challenge.platformFeePercent}%
                        {challenge.prizePool > 0 && (
                          <span className="text-fg-3 font-normal ml-1">
                            ({formatCurrency(platformFeeAmount)})
                          </span>
                        )}
                      </span>
                    </div>
                    {isActiveParticipant && estimatedPayout > 0 && (
                      <div className="flex justify-between text-sm py-2 px-3 rounded-lg bg-success-subtle border border-stroke-2">
                        <span className="text-success font-medium flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          Est. payout if you win
                        </span>
                        <span className="font-semibold text-success">
                          {formatCurrency(estimatedPayout)}
                        </span>
                      </div>
                    )}
                  </div>

                  {isActiveParticipant && nextMilestone && (
                    <Button className="w-full" asChild>
                      <Link href={`/challenges/${id}/submit`}>
                        <Upload className="w-4 h-4" />
                        Submit Proof
                      </Link>
                    </Button>
                  )}

                  {isCreator && challenge.status === "PENDING" && (
                    <form
                      action={async () => {
                        "use server";
                        await startChallenge(id);
                      }}
                    >
                      <Button
                        type="submit"
                       
                        className="w-full"
                      >
                        <Play className="w-4 h-4" />
                        Start Challenge
                      </Button>
                    </form>
                  )}

                  {!myParticipant && challenge.status === "PENDING" && (
                    <Button className="w-full" asChild>
                      <Link href={`/challenges/join/${challenge.inviteCode}`}>
                        <Users className="w-4 h-4" />
                        Join for {formatCurrency(challenge.stakeAmount)}
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Milestone tracker */}
              {challenge.milestones.length > 0 && (
                <Card className="border-stroke-2 bg-surface">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Target className="w-4 h-4 text-brand-fg" />
                      Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-xs text-fg-3 mb-2">
                      <span>
                        {
                          challenge.milestones.filter(
                            (m) => m.status === "COMPLETED"
                          ).length
                        }{" "}
                        of {challenge.milestones.length} milestones
                      </span>
                      <span>
                        {Math.round(
                          (challenge.milestones.filter(
                            (m) => m.status === "COMPLETED"
                          ).length /
                            challenge.milestones.length) *
                            100
                        )}
                        %
                      </span>
                    </div>
                    <Progress
                      value={
                        (challenge.milestones.filter(
                          (m) => m.status === "COMPLETED"
                        ).length /
                          challenge.milestones.length) *
                        100
                      }
                      className="h-2"
                    />
                    <div className="flex gap-1 pt-1 flex-wrap">
                      {challenge.milestones.map((m, i) => (
                        <div
                          key={m.id}
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-semibold border ${
                            m.status === "COMPLETED"
                              ? "bg-success border-success text-fg-1"
                              : m.status === "ACTIVE"
                              ? "bg-brand border-brand text-fg-1"
                              : m.status === "FAILED"
                              ? "bg-danger border-danger text-fg-1"
                              : "bg-surface border-stroke-2 text-fg-3"
                          }`}
                          title={m.title}
                        >
                          {i + 1}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
