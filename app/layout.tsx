import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import "./globals.css";
import { themeScript } from "@/components/theme/theme-script";

// Headings get Bricolage Grotesque for its quirky, hand-set feel; body text
// uses Instrument Sans, which stays readable at small sizes.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});
const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

// Social preview images need absolute URLs. On Vercel, fall back to the
// production domain it provides when NEXT_PUBLIC_APP_URL isn't usable.
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = URL.canParse(appUrl)
  ? appUrl
  : vercelDomain
    ? `https://${vercelDomain}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
          colorPrimary: "var(--brand)",
          colorPrimaryForeground: "var(--on-brand)",
          colorBackground: "var(--surface)",
          colorInput: "var(--surface)",
          colorInputForeground: "var(--fg-1)",
          colorForeground: "var(--fg-1)",
          colorMutedForeground: "var(--fg-3)",
          colorNeutral: "var(--fg-1)",
          colorBorder: "var(--stroke-1)",
          borderRadius: "8px",
          fontFamily: "var(--font-sans)",
        },
      }}
    >
      <html
        lang="en"
        className={`${display.variable} ${body.variable} ${mono.variable}`}
        suppressHydrationWarning
      >
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        </head>
        <body
          className="antialiased bg-canvas text-fg-1"
        >
          {children}
          <Toaster
            theme="system"
            position="top-right"
            toastOptions={{
              style: {
                background: "var(--surface)",
                border: "1px solid var(--stroke-2)",
                borderRadius: "8px",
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
