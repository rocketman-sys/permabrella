import Link from "next/link";
import { PageHeroBar } from "@/components/layout/PageHeroBar";
import { TopicCard } from "@/components/community/TopicCard";
import {
  latestConversationsQuery,
  listRecentlyActiveThreads,
  listTopicsOrdered,
  unansweredQuery,
} from "@/lib/community/service";
import { RecentlyActiveThreads } from "@/components/community/RecentlyActiveThreads";
import { formatPosted } from "@/lib/posts/format";
import { redirect } from "next/navigation";
import { connection } from "next/server";

const link =
  "inline-flex min-h-11 items-center text-sm font-semibold text-[var(--pb-accent-2)] underline underline-offset-4";
export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; page?: string }>;
}) {
  await connection();
  const now = new Date();
  const params = await searchParams;
  const unansweredOnly = params.view === "unanswered";
  const page = unansweredOnly ? Math.max(1, Math.min(10000, parseInt(params.page ?? "1", 10) || 1)) : 1;
  const [topicRows, recentRows, open] = await Promise.all([
    listTopicsOrdered(),
    unansweredOnly ? [] : listRecentlyActiveThreads(now),
    unansweredQuery(now, unansweredOnly ? 12 : 3, (page - 1) * 12),
  ]);
  if (page > 1 && !open.length) redirect("/community?view=unanswered");
  const total = open[0]?.total ?? 0;
  const older =
    !unansweredOnly && recentRows.length === 0
      ? (await latestConversationsQuery(undefined, now)).filter((row) => row.replyCount > 0)
      : [];
  const tab =
    "inline-flex min-h-11 items-center rounded-full border border-[var(--pb-line)] px-3 text-sm font-semibold aria-[current=page]:border-[var(--pb-accent-2)] aria-[current=page]:bg-[var(--pb-accent-2)] aria-[current=page]:text-white";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <PageHeroBar
        title="Community Q&A"
        iconSrc="/brand/icon-qa.svg"
        subtitle="Practical questions by topic — soil, water, land, preservation, and more."
        actions={
          <Link
            href="/community/new"
            className="inline-flex rounded-lg bg-[var(--perm-primary)] px-4 py-2 text-sm font-medium text-white hover:opacity-95"
          >
            New thread
          </Link>
        }
      />

      <nav aria-label="Discussion views" className="mt-4 flex flex-wrap gap-2">
        <Link className={tab} href="/community" aria-current={unansweredOnly ? undefined : "page"}>
          Latest
        </Link>
        <Link
          className={tab}
          href="/community?view=unanswered"
          aria-current={unansweredOnly ? "page" : undefined}
        >
          Awaiting a reply ({total})
        </Link>
        <a href="#topics" className={link}>
          Browse topics
        </a>
      </nav>
      {!unansweredOnly && <RecentlyActiveThreads rows={recentRows} initialNow={now.getTime()} />}
      {older.length > 0 && (
        <section className="mt-5">
          <h2 className="pb-display text-xl">Latest conversations</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {older.map((row) => (
              <li key={row.id}>
                <Link
                  href={`/community/${row.topicSlug}/${row.id}`}
                  className="block h-full rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 [overflow-wrap:anywhere] hover:underline"
                >
                  <span className="block text-xs font-semibold text-[var(--pb-accent-2)]">
                    {row.topicName}
                  </span>
                  <span className="mt-1 block font-semibold">{row.title}</span>
                  <span className="mt-1 block text-sm text-[var(--pb-ink-soft)]">
                    {row.replyCount} {row.replyCount === 1 ? "reply" : "replies"} · Last activity{" "}
                    {formatPosted(row.latestAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(unansweredOnly || open.length > 0) && (
        <section className="mt-6 rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 sm:p-6">
          <h2 className="pb-display text-xl">Can you help with a first reply?</h2>
          {open.length ? (
            <ul className="mt-2 divide-y divide-[var(--pb-line)]">
              {open.map((row) => (
                <li key={row.id}>
                  <Link
                    className="block py-3 [overflow-wrap:anywhere] hover:underline"
                    href={`/community/${row.topicSlug}/${row.id}`}
                  >
                    <span className="block text-xs font-semibold text-[var(--pb-accent-2)]">
                      {row.topicName} · {formatPosted(row.createdAt)}
                    </span>
                    <span className="mt-1 block font-semibold">{row.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">
              No open questions are waiting for a first reply.{" "}
              <Link className={link} href="/community/new">
                Ask a question
              </Link>
            </p>
          )}
          {!unansweredOnly && total > 3 && (
            <Link href="/community?view=unanswered" className={link}>
              All {total} waiting for a reply
            </Link>
          )}
          {unansweredOnly && total > 12 && (
            <nav aria-label="Unanswered pages" className="flex justify-between">
              {page > 1 ? (
                <Link className={link} href={`/community?view=unanswered&page=${page - 1}`}>
                  Previous
                </Link>
              ) : (
                <span />
              )}
              {total > page * 12 && (
                <Link className={link} href={`/community?view=unanswered&page=${page + 1}`}>
                  Next
                </Link>
              )}
            </nav>
          )}
        </section>
      )}
      <h2 id="topics" className="mt-8 scroll-mt-28 text-xl font-semibold text-[var(--perm-primary)]">
        Browse topics
      </h2>
      {topicRows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-[var(--perm-border)] px-4 py-8 text-center text-sm text-[var(--perm-muted)]">
          No discussion topics are available yet. Please check back soon.
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {topicRows.map((topic) => (
            <li key={topic.id}>
              <TopicCard topic={topic} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
