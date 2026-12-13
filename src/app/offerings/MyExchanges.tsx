import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { ownedExchange } from "@/lib/exchange/queries";
import { formatPosted } from "@/lib/posts/format";

export async function MyExchanges({ userId }: { userId: string }) {
  const rows = await db
    .select({ id: posts.id, title: posts.title, status: posts.status, until: posts.expiresAt })
    .from(posts)
    .where(ownedExchange(userId))
    .orderBy(desc(posts.updatedAt));
  if (!rows.length) return null;
  const now = new Date().getTime();
  const due = rows.filter(
    (r) => r.status === "active" && r.until && +r.until > now && +r.until <= now + 7 * 86400000,
  );
  return (
    <details
      open={due.length > 0}
      className="mt-4 [overflow-wrap:anywhere] rounded-xl bg-[var(--pb-surface)] px-4 text-sm"
    >
      <summary className="cursor-pointer py-3 font-semibold text-[var(--pb-accent-2)]">
        My listings ({rows.length}){due.length > 0 && ` · ${due.length} expiring this week`}
      </summary>
      <p>Open a listing to confirm availability, renew it or mark it complete.</p>
      {rows.map((row) => (
        <Link
          key={row.id}
          href={`/offerings/${row.id}`}
          className="flex min-h-11 flex-wrap justify-between gap-x-4 border-b border-[var(--pb-line)] py-3"
        >
          <span className="font-semibold underline">{row.title}</span>
          <span>
            {row.status === "expired"
              ? "Closed"
              : row.until
                ? +row.until <= now
                  ? "Expired"
                  : `Until ${formatPosted(row.until)}`
                : "No expiry"}
          </span>
        </Link>
      ))}
    </details>
  );
}
