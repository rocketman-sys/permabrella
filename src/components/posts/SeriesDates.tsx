import Link from "next/link";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { listingVisibility } from "@/lib/posts/visibility";
import { formatEventWhen } from "@/lib/posts/format";
import { maxDates, seriesLabel } from "@/lib/posts/series";

export async function SeriesDates({ post }: { post: typeof posts.$inferSelect }) {
  const label = seriesLabel(post.metadata);
  if (!label || post.type !== "event" || !post.authorId) return null;
  const rows = await db
    .select({ id: posts.id, date: posts.eventDate })
    .from(posts)
    .where(
      and(
        eq(posts.type, "event"),
        eq(posts.authorId, post.authorId),
        listingVisibility(),
        sql`${posts.metadata}->>'seriesId'=${post.metadata.seriesId}`,
      ),
    )
    .orderBy(asc(posts.eventDate))
    .limit(maxDates);
  if (!rows.length) return null;
  return (
    <section className="mt-5 rounded-lg border border-[var(--pb-line)] p-4">
      <h2 className="text-base font-bold">Dates in this series</h2>
      <p className="mt-1 text-sm">{label} · NSW time. Open a date to add it to your calendar.</p>
      <ul className="mt-2 divide-y divide-[var(--pb-line)] text-sm">
        {rows.map((row) => (
          <li key={row.id}>
            {row.id === post.id ? (
              <span aria-current="page" className="block py-3 font-bold">
                {formatEventWhen(row.date)} · This date
              </span>
            ) : (
              <Link
                className="flex min-h-11 items-center font-semibold text-[var(--pb-accent-2)] underline"
                href={`/events/${row.id}`}
              >
                {formatEventWhen(row.date)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
