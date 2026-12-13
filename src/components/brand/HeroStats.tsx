import Link from "next/link";

type CommunityStats = {
  communityGroups: number;
  discussions: number;
  events: number;
  grants: number;
};

const counters = [
  { key: "communityGroups", label: "Community groups", href: "/directory" },
  { key: "discussions", label: "Discussions", href: "/community" },
  { key: "events", label: "Events listed", href: "/events" },
  { key: "grants", label: "Grant listings", href: "/grants" },
] as const;

export function HeroStats({ stats }: { stats?: CommunityStats }) {
  return (
    <section
      className="mt-4 border-t border-dashed border-[var(--pb-line)] pt-3 sm:mt-6 sm:pt-5"
      aria-label="Community at a glance"
      aria-busy={!stats}
    >
      <p className="sr-only text-center sm:not-sr-only sm:mb-3 text-xs text-[var(--pb-ink-soft)]">
        Across the Northern Rivers
        {!stats ? <span className="sr-only"> — loading community totals</span> : null}
      </p>
      <div className="grid grid-cols-4 gap-1 sm:gap-6">
        {counters.map(({ key, label, href }) => (
          <Link
            key={key}
            href={href}
            className="group rounded-md py-1 sm:px-1 sm:py-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pb-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pb-surface)]"
            aria-label={`${stats ? `${stats[key].toLocaleString("en-AU")} ` : ""}${label.toLowerCase()} — browse`}
          >
            <p className="pb-display text-2xl leading-none tracking-tight text-[var(--pb-primary)] transition group-hover:text-[var(--pb-primary-dk)] sm:text-[2.25rem] tabular-nums">
              {stats ? stats[key].toLocaleString("en-AU") : "—"}
            </p>
            <p className="mt-1 text-xs font-semibold leading-snug text-[var(--pb-ink-soft)] sm:hidden">
              {{ communityGroups: "Groups", discussions: "Threads", events: "Events", grants: "Grants" }[key]}
            </p>
            <p className="pb-tag mt-2 hidden text-[var(--pb-muted)] sm:block">{label}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
