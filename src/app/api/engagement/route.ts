import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { isMetric } from "@/lib/engagement";
import { SITE_ORIGIN } from "@/lib/site";

// A small per-instance ceiling bounds bursts without fingerprinting visitors.
let minute = -1;
let count = 0;
export async function POST(request: Request) {
  if (
    process.env.VERCEL_ENV !== "production" ||
    request.headers.get("origin") !== SITE_ORIGIN ||
    request.headers.get("sec-fetch-site") !== "same-origin" ||
    request.headers.get("host") !== new URL(SITE_ORIGIN).host
  ) {
    return new Response(null, { status: 403 });
  }
  const metric = request.headers.get("x-permabrella-action");
  if (!isMetric(metric)) return new Response(null, { status: 400 });
  const now = Math.floor(Date.now() / 60000);
  if (minute !== now) {
    minute = now;
    count = 0;
  }
  if (++count > 180) return new Response(null, { status: 429 });
  try {
    await db.execute(sql`insert into engagement_daily (day, metric)
      values ((now() at time zone 'Australia/Sydney')::date, ${metric})
      on conflict (day, metric) do update set total = engagement_daily.total + 1`);
    return new Response(null, { status: 204 });
  } catch {
    console.error("[engagement] Unable to update daily totals.");
    return new Response(null, { status: 503 });
  }
}
