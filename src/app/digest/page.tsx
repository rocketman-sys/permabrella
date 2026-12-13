import { SectionIcon, SectionScene, type Subject } from "@/components/brand/SectionArt";
import Link from "next/link";
import { connection } from "next/server";
import { ShareListing } from "@/components/posts/ShareListing";
import { latestConversationsQuery, unansweredQuery } from "@/lib/community/service";
import { exchangeInfo } from "@/lib/exchange/options";
import { pageMetadata } from "@/lib/metadata";
import { digestEventDate, dueThisWeek } from "@/lib/posts/digest";
import { eventWindow } from "@/lib/posts/event-dates";
import { formatPosted } from "@/lib/posts/format";
import { listingFreshness } from "@/lib/posts/freshness";
import { listGrantsClosingSoon, listPostsByType, listPostsByTypes } from "@/lib/posts/service";
import { placeLabel } from "@/lib/search/areas";
import { SITE_ORIGIN } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Weekly community digest | PermaBrella",
  description:
    "Seven days of Northern Rivers events and grant deadlines, plus local offers, requests and conversations.",
  path: "/digest",
});

type Item = { href: string; title: string; note: string };
const link =
  "inline-flex min-h-11 items-center text-sm font-semibold text-[var(--pb-accent-2)] underline underline-offset-4";

function Section({
  title,
  icon,
  items,
  empty,
  href,
  action,
}: {
  title: string;
  icon: Subject;
  items: Item[];
  empty: string;
  href: string;
  action: string;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] px-4 pt-4 pb-2 sm:px-5">
      <div className="mb-2 flex items-center gap-3">
        <SectionIcon subject={icon} size={40} />
        <h2 className="pb-display text-xl">{title}</h2>
      </div>
      {items.length ? (
        <ul className="divide-y divide-[var(--pb-line)]">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block rounded py-3 [overflow-wrap:anywhere] hover:underline">
                <span className="block text-sm font-semibold text-[var(--pb-accent-2)]">{item.note}</span>
                <span className="mt-0.5 block font-bold leading-snug">{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-3 text-sm text-[var(--pb-ink-soft)]">{empty}</p>
      )}
      <Link href={href} className={link}>
        {action}
      </Link>
    </section>
  );
}

export default async function DigestPage() {
  await connection();
  const now = new Date();
  const { from, until } = eventWindow("week", now);
  const [events, grants, exchange, waiting, latest] = await Promise.all([
    listPostsByType({ type: "event", period: "week", limit: 100 }),
    listGrantsClosingSoon({ now }),
    listPostsByTypes({ types: ["offering", "wanted"], limit: 5 }),
    unansweredQuery(now, 3),
    latestConversationsQuery(undefined, now),
  ]);
  const closing = grants.filter((p) => dueThisWeek(p, from, until));
  const questions = waiting.map((r) => ({
    href: `/community/${r.topicSlug}/${r.id}`,
    title: r.title,
    note: `First reply welcome · ${r.topicName} · ${formatPosted(r.createdAt)}`,
  }));
  const replies = latest
    .filter((r) => r.replyCount > 0 && !waiting.some((w) => w.id === r.id))
    .map((r) => ({
      href: `/community/${r.topicSlug}/${r.id}`,
      title: r.title,
      note: `${r.replyCount} ${r.replyCount === 1 ? "reply" : "replies"} · ${r.topicName} · ${formatPosted(r.latestAt)}`,
    }));
  const week = `${formatPosted(from)} – ${formatPosted(new Date(+until - 1))}`;
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <header className="relative overflow-hidden rounded-2xl border border-[#cad6b7] bg-[#e6edd9] p-5 sm:p-7">
        <div className="md:w-[63%]">
          <p className="pb-tag text-[var(--pb-accent-2)]">Northern Rivers · NSW</p>
          <h1 className="pb-display mt-2 text-3xl sm:text-4xl">Weekly community digest</h1>
          <p className="mt-2 font-bold text-[var(--pb-accent-2)]">{week}</p>
          <p className="mt-2 max-w-xl text-sm text-[var(--pb-ink-soft)]">
            The next seven days in NSW time, plus current exchanges and conversations. Updated daily.
          </p>
        </div>
        <div className="flex items-end justify-between gap-2 md:w-[60%]">
          <ShareListing
            title="This week in the Northern Rivers | PermaBrella"
            url={`${SITE_ORIGIN}/digest`}
            label="Share the weekly digest"
          />
          <SectionScene
            subject="mail"
            className="-mr-5 -mb-5 min-w-0 max-w-44 flex-1 sm:-mr-7 sm:-mb-7 md:absolute md:right-0 md:bottom-0 md:m-0 md:w-[40%] md:max-w-none"
          />
        </div>
      </header>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        <div className="grid min-w-0 gap-4">
          <Section
            title="Coming up this week"
            icon="events"
            items={events.slice(0, 8).map(({ post }) => ({
              href: `/events/${post.id}`,
              title: post.title,
              note: [digestEventDate(post), placeLabel(post)].filter(Boolean).join(" · "),
            }))}
            empty="No dated events in the next seven days. See Events for regular gatherings or add a date."
            href={events.length > 8 ? "/events?when=week" : "/events"}
            action={events.length > 8 ? "All events this week" : "Browse all events"}
          />
          <Section
            title="Grants closing this week"
            icon="grants"
            items={closing.map((p) => ({
              href: `/grants/${p.id}`,
              title: p.title,
              note: listingFreshness(p, now).note,
            }))}
            empty="No confirmed grant deadlines in the next seven days."
            href="/grants"
            action="See upcoming grant deadlines"
          />
        </div>
        <div className="grid min-w-0 gap-4">
          <Section
            title="On the Exchange"
            icon="offerings"
            items={exchange.map(({ post }) => ({
              href: `/offerings/${post.id}`,
              title: post.title,
              note: [exchangeInfo(post)?.summary, placeLabel(post), formatPosted(post.updatedAt)]
                .filter(Boolean)
                .join(" · "),
            }))}
            empty="No current listings. A small offer or request can get things started."
            href="/offerings"
            action="Give, swap or ask"
          />
          <Section
            title="Join the conversation"
            icon="qa"
            items={[...questions, ...replies].slice(0, 5)}
            empty="No open questions or replies to show. Start a discussion about what’s happening near you."
            href="/community"
            action="Explore discussions"
          />
        </div>
      </div>
      <p className="mt-5 text-center text-sm">
        Got something for the community?{" "}
        <Link href="/submit" className={link}>
          Post a listing
        </Link>
      </p>
    </div>
  );
}
