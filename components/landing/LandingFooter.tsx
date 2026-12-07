import Link from "next/link";
import { Logo } from "./Logo";

const links = [
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Terms of service", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-stroke-2">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Logo />
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-body text-fg-2 hover:text-fg-1 hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-caption text-fg-3">© {new Date().getFullYear()} Pledge</p>
      </div>
    </footer>
  );
}
