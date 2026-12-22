import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCta({ href }: { href: string }) {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20">
      <div className="rounded-2xl bg-brand px-8 py-14 text-center text-on-brand">
        <h2 className="font-display text-title-1 font-bold tracking-tight sm:text-large-title">
          Stop saying &ldquo;next month.&rdquo;
        </h2>
        <p className="mx-auto mt-3 max-w-md text-body-lg font-semibold opacity-80">
          Free to join. Pledge keeps 10% of the pool when a challenge ends.
        </p>
        <Button asChild size="lg" variant="outline" className="mt-8 border-transparent bg-canvas text-fg-1 hover:bg-surface-hover">
          <Link href={href}>Start your first challenge</Link>
        </Button>
      </div>
    </section>
  );
}
