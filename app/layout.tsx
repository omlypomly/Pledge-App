import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pledge. — Accountability Challenges with Real Stakes",
  description:
    "Put your money where your goals are. Join friend groups, stake money, hit milestones, and win the prize pool.",
  keywords: ["accountability", "challenges", "fitness goals", "money stake", "friend groups"],
  openGraph: {
    title: "Pledge.",
    description: "Accountability challenges with real financial stakes",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#91c687",
          colorBackground: "#292929",
          colorInputBackground: "#1f1f1f",
          borderRadius: "4px",
          fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
        },
      }}
    >
      <html lang="en" className="dark">
        <body
          className="antialiased bg-canvas text-fg-1"
        >
          {children}
          <Toaster
            theme="dark"
            position="top-right"
            toastOptions={{
              style: {
                background: "var(--surface)",
                border: "1px solid var(--stroke-2)",
                borderRadius: "4px",
                boxShadow: "var(--shadow-16)",
                color: "var(--fg-1)",
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
