import Link from 'next/link';
import { connection } from 'next/server';
import { latestConversationsQuery } from '@/lib/community/service';
import { SharedText } from '@/components/ui/SharedText';
import { formatEventWhen } from '@/lib/posts/format';
import type { Region } from '@/lib/regions';

export async function LatestConversations({ region }: { region?: Region }) {
  await connection();
  let rows: Awaited<ReturnType<typeof latestConversationsQuery>> = [];
  let failed = false;
  try { rows = await latestConversationsQuery(region); }
  catch { failed = true; console.error('[homepage] Unable to load public conversations.'); }
  return <section className="mt-8" aria-labelledby="latest-conversations-heading">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="latest-conversations-heading" className="pb-display text-2xl">Latest conversations</h2>
      <Link href="/community" className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--pb-accent-2)] underline underline-offset-4">View all discussions</Link>
    </div>
    <div className="flex flex-wrap items-center gap-x-4 text-sm text-[var(--pb-ink-soft)]">
      <p>The latest posts and replies{region ? ' in your selected region' : ' from the community'}.</p>
      <Link href="/community?view=unanswered" className="inline-flex min-h-11 items-center font-semibold text-[var(--pb-accent-2)] underline underline-offset-4">Questions awaiting a reply</Link>
    </div>
    {rows.length ? <ul className="mt-3 grid gap-2 md:grid-cols-3">{rows.map(row => <li key={row.id}>
      <div className="relative block h-full rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-3 md:p-5 transition hover:border-[var(--pb-accent-2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pb-accent-2)]">
        <p className="text-xs font-semibold text-[var(--pb-accent-2)]">{row.topicName}</p>
        <h3 className="mt-1 break-words text-base md:text-lg font-semibold"><Link href={`/community/${row.topicSlug}/${row.id}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--pb-accent-2)]">{row.title}</Link></h3>
        <p className="mt-3 hidden break-words text-sm md:block leading-relaxed text-[var(--pb-ink-soft)]"><SharedText text={row.body.replace(/\s+/g, " ").trim()} maxLength={180} /></p>
        <p className="mt-1 text-xs md:mt-4 leading-relaxed text-[var(--pb-muted)]">{row.isReply ? 'Last reply' : 'Started'} <time dateTime={row.latestAt.toISOString()}>{formatEventWhen(row.latestAt)}</time></p>
        <p className="mt-1 text-xs font-semibold">{row.replyCount} {row.replyCount === 1 ? 'reply' : 'replies'}</p>
      </div>
    </li>)}</ul> : <p className="mt-4 rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-3 md:p-5 text-sm" role={failed ? 'status' : undefined}>{failed ? 'Conversations could not be loaded. Please visit Discussions or try again shortly.' : `No conversations listed${region ? ' in this region' : ''} yet. Visit Discussions to start one.`}</p>}
  </section>;
}
