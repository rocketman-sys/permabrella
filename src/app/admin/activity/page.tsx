import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { metrics } from "@/lib/engagement";
import { requireEnquiryAdmin } from "@/lib/network/service";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  await requireEnquiryAdmin();
  const result = await db.execute<{ metric: string; week: number; month: number }>(sql`
    with calendar as (select (now() at time zone 'Australia/Sydney')::date as today),
    data as (
      select metric, day, total from engagement_daily
      union all
      select 'published', (created_at at time zone 'UTC' at time zone 'Australia/Sydney')::date, 1
      from posts where author_id is not null and source = 'direct' and status in ('active','expired')
    )
    select metric, coalesce(sum(total) filter (where day >= today-6), 0)::int as week,
           sum(total)::int as month
    from data, calendar where day between today-29 and today group by metric
  `);
  const rows = new Map(result.rows.map((row) => [row.metric, row]));
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="pb-display text-3xl">Community activity</h1>
      <p className="my-4 text-sm">
        Rolling totals include today in NSW. Search and click counts start on 13 December 2026. Some browsers
        block counting.
      </p>
      <div className="rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th scope="col">Action</th>
              <th className="text-right" scope="col">
                7 days
              </th>
              <th className="text-right" scope="col">
                30 days
              </th>
            </tr>
          </thead>
          <tbody>
            {Object.entries({ ...metrics, published: "Published member listings" }).map(([key, label]) => (
              <tr className="border-t border-[var(--pb-line)]" key={key}>
                <th scope="row" className="py-3 font-medium">
                  {label}
                </th>
                <td className="text-right tabular-nums">{rows.get(key)?.week ?? 0}</td>
                <td className="text-right tabular-nums">{rows.get(key)?.month ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm">
        Search counts include site and group results pages. Clicks indicate interest only. They cannot tell us
        whether someone made contact, booked or attended. Published listings come from existing account posts
        and exclude imports without an author.
      </p>
    </div>
  );
}
