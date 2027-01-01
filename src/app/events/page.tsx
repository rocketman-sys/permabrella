import { eventKind, eventPeriods } from "@/lib/posts/event-dates";
import { Select } from "@/components/ui/Select";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { PostList } from "@/components/posts/PostList";
import { PageHeroBar } from "@/components/layout/PageHeroBar";
import { EVENT_STYLES, eventStyle, eventStyleLabel, parseEventStyle } from "@/lib/posts/event-styles";
import { listPostsByType } from "@/lib/posts/service";
import { browseDefaultEvents } from "@/lib/posts/public-cache";
import { areas, parseArea } from "@/lib/search/areas";

export const metadata = pageMetadata({
  title: "Events & workshops | PermaBrella",
  description:
    "Workshops, skill shares and working bees across the Northern Rivers. Find a gathering and check how to join.",
  path: "/events",
});

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; view?: string; style?: string; when?: string }>;
}) {
  const params = await searchParams;
  const region = parseArea(params.region);
  const style = parseEventStyle(params.style);
  const view = params.view === "past" ? "past" : "current";
  const period = view === "past" ? undefined : eventPeriods.find((p) => p.value === params.when)?.value;
  const listed = !region && !period && !style && view === "current"
    ? await browseDefaultEvents()
    : await listPostsByType({ type: "event", region, view, period, limit: 100 });
  const items = style ? listed.filter(({ post }) => eventStyle(post) === style) : listed;
  const dated = items.filter(({ post }) => eventKind(post) === "dated");
  const groups = [
    { title: view === "past" ? "Past events" : "Upcoming events", items: dated },
    {
      title: "Regular gatherings & dates to confirm",
      items: items.filter(({ post }) => ["regular", "undated"].includes(eventKind(post))),
    },
    {
      title: "Ongoing listings & recordings",
      items: items.filter(({ post }) => ["nursery", "recording"].includes(eventKind(post))),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <PageHeroBar
        subject="events"
        title="Events & workshops"
        subtitle="Find a market, skill share or working bee. You can post one date or a series. All dates use NSW time."
        actions={
          <Link
            href="/events/new"
            className="inline-flex min-h-11 items-center rounded-lg bg-[var(--perm-primary)] px-4 text-sm font-semibold text-white"
          >
            Add an event
          </Link>
        }
      />
      <form
        key={JSON.stringify([region, style, view, period])}
        action="/events#event-results"
        aria-label="Filter events"
        className="mt-5 grid grid-cols-2 items-end gap-3 rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 text-sm font-semibold sm:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <label className="min-w-0">
          When
          <Select name="when" defaultValue={period ?? ""} className="mt-1 font-normal">
            <option value="">All dates</option>
            {eventPeriods.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="min-w-0">
          Region
          <Select name="region" defaultValue={region ?? ""} className="mt-1 font-normal">
            <option value="">All regions</option>
            {areas.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="col-span-2 min-w-0 min-[480px]:col-span-1">
          Event type
          <Select name="style" defaultValue={style ?? ""} className="mt-1 font-normal">
            <option value="">All types</option>
            {EVENT_STYLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
        </label>
        <button
          type="submit"
          className="col-span-2 min-h-11 min-[480px]:col-span-1 rounded-lg bg-[var(--pb-accent-2)] px-3 text-white"
        >
          {view === "past" ? "Find upcoming" : "Apply filters"}
        </button>
      </form>
      <section id="event-results" className="scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
          <p role="status">
            {view === "past" ? "Past" : (eventPeriods.find((p) => p.value === period)?.label ?? "All dates")}
            {style && ` · ${eventStyleLabel(style)}`}
            {region && ` · ${areas.find((a) => a.value === region)?.label}`} · {dated.length} dated{" "}
            {dated.length === 1 ? "event" : "events"}
          </p>
          <div className="flex gap-4 font-semibold text-[var(--pb-accent-2)] underline">
            {(region || style || period || view === "past") && (
              <Link href="/events" className="inline-flex min-h-11 items-center">
                Clear filters
              </Link>
            )}
            <Link
              href={`/events?${new URLSearchParams({ ...(view === "past" ? {} : { view: "past" }), ...(region ? { region } : {}), ...(style ? { style } : {}) })}`}
              className="inline-flex min-h-11 items-center"
            >
              {view === "past" ? "Upcoming" : "Past events"}
            </Link>
          </div>
        </div>
        {groups.map(
          (group) =>
            group.items.length > 0 && (
              <section key={group.title} className="mb-7">
                <h2 className="pb-display mb-3 text-xl">{group.title}</h2>
                <PostList items={group.items} basePath="/events" region={region} view={view} />
              </section>
            ),
        )}
        {!items.length && (
          <div className="rounded-xl border border-dashed border-[var(--pb-line)] bg-[var(--pb-surface)] p-5">
            <h2 className="pb-display text-xl">No events match this selection</h2>
            <p className="mt-2">Try another date or region. Hosting something locally?</p>
            <div className="flex flex-wrap gap-x-5 font-semibold text-[var(--pb-accent-2)] underline">
              <Link className="py-3" href="/events">
                See all upcoming events
              </Link>
              <Link className="py-3" href="/events/new">
                Share an event
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
