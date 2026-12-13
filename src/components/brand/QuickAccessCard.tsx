import { SectionIcon, type Subject } from "./SectionArt";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function QuickAccessCard({
  subject,
  tag,
  title,
  description,
  href,
}: {
  subject: Subject;
  tag?: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-3 sm:text-left rounded-lg border border-[var(--pb-line)] bg-[var(--pb-surface)] p-2 sm:p-4 shadow-[var(--pb-shadow-card)] transition",
        "hover:-translate-y-px hover:border-[var(--pb-primary)] hover:shadow-[var(--pb-shadow-card-hover)]"
      )}
    >
      <SectionIcon subject={subject} size={48} />
      <div>
        {tag && <p className="pb-tag mb-1 text-[var(--pb-accent-2)]">{tag}</p>}
        <h3 className="text-sm font-bold leading-snug tracking-tight text-[var(--pb-ink)] md:text-base">
          {title}
        </h3>
        <p className="mt-1 hidden text-sm leading-relaxed text-[var(--pb-ink-soft)] sm:block">
          {description}
        </p>
      </div>
    </Link>
  );
}
