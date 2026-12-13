import { and, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { posts, users } from "@/lib/db/schema";
import { month } from "./validation";
import { listingVisibility } from "@/lib/posts/visibility";
import { searchPostRegionVisibility } from "@/lib/search/region";
import { postTextMatch } from "@/lib/search/conditions";
import { parseArea } from "@/lib/search/areas";
import { normalizeSearchQuery, type SearchParam } from "@/lib/search/filters";
import { categories, intents, option, terms } from "./options";

export type ExchangeParams = {
  intent?: string;
  category?: string;
  terms?: string;
  region?: string;
  view?: string;
  q?: SearchParam;
  page?: string;
};
export function exchangeFilters(params: ExchangeParams) {
  const intent = option(intents, params.intent);
  const mode = option(terms, params.terms);
  return {
    intent,
    category: option(categories, params.category),
    terms: intent === "swap" || (intent && mode === "swap") ? undefined : mode,
    region: parseArea(params.region),
    q: normalizeSearchQuery(params.q),
    view: params.view === "past" ? ("past" as const) : ("current" as const),
  };
}
export type Filters = ReturnType<typeof exchangeFilters>;
const types = () => inArray(posts.type, ["offering", "wanted"]);
export function exchangeWhere(f: Filters, now = new Date()) {
  const mode = sql`coalesce(${posts.metadata}->>'exchangeTerms','')`;
  return and(
    types(),
    listingVisibility(f.view, now),
    f.region && searchPostRegionVisibility(f.region),
    f.intent === "request"
      ? eq(posts.type, "wanted")
      : f.intent === "offer"
        ? and(eq(posts.type, "offering"), ne(mode, "swap"))
        : f.intent === "swap"
          ? and(eq(posts.type, "offering"), eq(mode, "swap"))
          : undefined,
    f.terms && eq(mode, f.terms),
    f.category && sql`${posts.metadata}->>'exchangeCategory'=${f.category}`,
    postTextMatch(f.q),
  );
}
export const pageSize = 12;
export async function exchangePage(filters: Filters, page: number) {
  const rows = await db
    .select({
      post: posts,
      display: users.displayName,
      username: users.username,
      total: sql<number>`count(*) over()`.mapWith(Number),
    })
    .from(posts)
    .leftJoin(users, eq(users.id, posts.authorId))
    .where(exchangeWhere(filters))
    .orderBy(desc(posts.updatedAt), desc(posts.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  return {
    items: rows.map(({ post, display, username }) => ({ post, authorDisplay: display || username || null })),
    total: rows[0]?.total ?? 0,
  };
}
export function ownedExchange(userId: string) {
  return and(types(), eq(posts.authorId, userId), inArray(posts.status, ["active", "expired"]));
}
export function updateExchangeQuery(
  id: string,
  userId: string,
  version: Date,
  operation: "close" | "renew",
  now: Date,
) {
  // Guard the author, status and version together so stale tabs cannot overwrite a newer change.
  const until = new Date(+now + month);
  return db
    .update(posts)
    .set({
      status: operation === "close" ? "expired" : "active",
      updatedAt: now,
      expiresAt:
        operation === "close" ? now : sql`greatest(${posts.expiresAt},${until.toISOString()}::timestamp)`,
      metadata:
        operation === "close"
          ? sql`${posts.metadata} || jsonb_build_object('exchangeClosed',true)`
          : sql`(${posts.metadata} - 'exchangeClosed') || jsonb_build_object('confirmedAt',${now.toISOString()}::text)`,
    })
    .where(
      and(
        ownedExchange(userId),
        eq(posts.id, id),
        sql`date_trunc('milliseconds',${posts.updatedAt}) = ${version.toISOString()}::timestamp`,
      ),
    )
    .returning({ id: posts.id });
}
