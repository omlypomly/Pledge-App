"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { updateProfile, acceptTerms } from "@/lib/actions/users";
import { User, Bell, CreditCard, Shield, Save } from "lucide-react";

export default function SettingsPage() {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [displayName, setDisplayName] = useState(
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
  );
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  const handleSave = async () => {
    setLoading(true);
    try {
      const result = await updateProfile({ displayName, username: username || undefined, bio: bio || undefined });
      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-fg-1 mb-8">Settings</h1>

        <div className="space-y-6">
          {/* Profile Settings */}
          <Card className="border-stroke-2 bg-surface">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-fg-1">
                <User className="w-4 h-4 text-brand-fg" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={user?.imageUrl} />
                  <AvatarFallback>{user?.firstName?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm text-fg-2">Profile photo is managed by your Clerk account</p>
                  <p className="text-xs text-fg-3">{user?.emailAddresses[0]?.emailAddress}</p>
                </div>
              </div>

              <div>
                <Label>Display Name</Label>
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1"
                  placeholder="Your display name"
                />
              </div>

              <div>
                <Label>Username</Label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1"
                  placeholder="@yourusername"
                />
              </div>

              <div>
                <Label>Bio</Label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1"
                  placeholder="Tell others about yourself..."
                  rows={3}
                />
              </div>

              <Button onClick={handleSave} disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="border-stroke-2 bg-surface">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-fg-1">
                <Bell className="w-4 h-4 text-brand-fg" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Milestone deadlines", desc: "24h and 1h reminders", enabled: true },
                { label: "Community votes needed", desc: "When submissions need your vote", enabled: true },
                { label: "Elimination alerts", desc: "When someone is eliminated", enabled: false },
                { label: "Challenge updates", desc: "New participants, chat messages", enabled: false },
                { label: "Payout notifications", desc: "When prizes are distributed", enabled: true },
              ].map((notif) => (
                <div key={notif.label} className="flex items-center justify-between py-2 border-b border-stroke-2 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-fg-1">{notif.label}</div>
                    <div className="text-xs text-fg-3">{notif.desc}</div>
                  </div>
                  <button
                    className={`w-10 h-5 rounded-full transition-colors ${
                      notif.enabled ? "bg-brand" : "bg-surface-3"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-fg-1 mx-auto transition-transform ${notif.enabled ? "translate-x-2.5" : "-translate-x-2.5"}`} />
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Payment Settings */}
          <Card className="border-stroke-2 bg-surface">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-fg-1">
                <CreditCard className="w-4 h-4 text-brand-fg" />
                Payment & Payouts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-fg-2">
                Connect your Stripe account to receive winnings directly to your bank.
              </p>
              <Button variant="outline" className="w-full">
                Connect Stripe Account
              </Button>
              <p className="text-xs text-fg-3 text-center">
                Powered by Stripe Connect. Your banking info is never stored on our servers.
              </p>
            </CardContent>
          </Card>

          {/* Legal */}
          <Card className="border-stroke-2 bg-surface">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-fg-1">
                <Shield className="w-4 h-4 text-brand-fg" />
                Legal & Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-fg-1">Terms of Service</div>
                  <div className="text-xs text-fg-3">Last accepted: Today</div>
                </div>
                <Badge variant="success">Accepted</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-fg-1">Age Verification (18+)</div>
                  <div className="text-xs text-fg-3">Required to participate</div>
                </div>
                <Badge variant="success">Verified</Badge>
              </div>
              <div className="pt-2 flex gap-3 text-xs text-fg-3">
                <a href="/terms" className="hover:text-fg-2 underline">Terms of Service</a>
                <a href="/privacy" className="hover:text-fg-2 underline">Privacy Policy</a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
