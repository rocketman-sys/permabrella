import { exchangeInfo } from "@/lib/exchange/options";
import Link from "next/link";
import { listRecentForFeed } from "@/lib/posts/service";
import { REGIONS, type Region } from "@/lib/regions";
import { placeLabel } from "@/lib/search/areas";
import { listingFreshness } from "@/lib/posts/freshness";

export async function FeedTimeline({ region, featured }: { region?: Region; featured: React.ReactNode }) {
  const { events, opportunities, funding } = await listRecentForFeed({ region });
  const area = REGIONS.find((r) => r.value === region)?.label;
  const localHref = (path: string) => (region ? `${path}?region=${region}` : path);
  const link =
    "inline-flex min-h-11 items-center font-semibold text-sm underline underline-offset-4 text-[var(--pb-accent-2)]";
  const cards = (items: typeof events) => (
    <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ post }) => {
        const status = listingFreshness(post);
        const path =
          post.type === "event"
            ? "events"
            : post.type === "grant"
              ? "grants"
              : post.type.startsWith("land_")
                ? "land-connect"
                : "offerings";
        return (
          <li key={post.id}>
            <Link
              href={`/${path}/${post.id}`}
              className="block h-full rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 hover:border-[var(--pb-accent-2)]"
            >
              <p className="text-xs font-semibold text-[var(--pb-accent-2)]">
                {[
                  post.type === "event"
                    ? status.note
                    : post.type === "grant"
                      ? "Grant closing soon"
                      : exchangeInfo(post)?.summary ?? "Land",
                  placeLabel(post),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <h3 className="mt-1 font-bold leading-snug">{post.title}</h3>
              {post.type === "grant" && <p className="mt-1 text-sm">{status.note}</p>}
              {post.type === "event" && Boolean(post.metadata.verificationNote) && (
                <p className="mt-1 text-xs text-[#72510c]">Check details with the organiser</p>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
  return (
    <>
      <section aria-labelledby="connections-heading">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 id="connections-heading" className="pb-display text-2xl">
            What’s on this week{area ? ` in ${area}` : ""}
          </h2>
          <div className="flex flex-wrap gap-x-4">
            <Link href="/digest" className={link}>Weekly digest</Link>
            <Link href={localHref("/events")} className={link}>All events</Link>
          </div>
        </div>
        {events.length ? (
          cards(events)
        ) : (
          <p>
            No dates listed for the next seven days.{" "}
            <Link href="/events/new" className={link}>
              Share an event
            </Link>
          </p>
        )}
        {region && (
          <Link href="/" className={link}>
            Show all regions
          </Link>
        )}
      </section>
      {featured}
      <section aria-labelledby="opportunities-heading" className="mt-5">
        <h2 id="opportunities-heading" className="pb-display text-2xl">
          Local opportunities
        </h2>
        {cards([...opportunities, ...funding])}
        <div className="flex flex-wrap gap-x-5">
          <Link href={localHref("/offerings")} className={link}>
            Give, swap or ask
          </Link>
          <Link href={`${localHref("/grants")}#closing-soon`} className={link}>
            Grants closing soon
          </Link>
        </div>
      </section>
    </>
  );
}
