import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function QuickAccessCard({
  iconSrc,
  iconAlt,
  tag,
  title,
  description,
  href,
}: {
  iconSrc: string;
  iconAlt: string;
  tag?: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col items-center gap-1 text-center sm:flex-row sm:items-start sm:gap-4 sm:text-left rounded-lg border border-[var(--pb-line)] bg-[var(--pb-surface)] p-2 sm:p-4 shadow-[var(--pb-shadow-card)] transition",
        "hover:-translate-y-px hover:border-[var(--pb-primary)] hover:shadow-[var(--pb-shadow-card-hover)]"
      )}
    >
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--pb-bg)] text-[var(--pb-ink)]"
        aria-hidden
      >
        <Image
          src={iconSrc}
          alt={iconAlt}
          width={32}
          height={32}
          unoptimized
          className="h-8 w-8"
        />
      </div>
      <div>{tag ? (
        <p className="pb-tag mb-1 text-[var(--pb-accent-2)]">{tag}</p>
      ) : null}
      <h3 className="text-sm font-bold leading-snug tracking-tight text-[var(--pb-ink)] md:text-base">
        {title}
      </h3>
      <p className="mt-1 hidden text-sm sm:block leading-relaxed text-[var(--pb-ink-soft)]">
        {description}
      </p>
      </div>
    </Link>
  );
}
