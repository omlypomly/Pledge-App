import Image from "next/image";
import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="hover-wiggle flex items-center rounded-md" aria-label="Pledge home">
      <Image
        src="/brand/wordmark.png"
        alt="Pledge"
        width={547}
        height={160}
        priority
        className="wiggle-target h-8 w-auto"
      />
    </Link>
  );
}
