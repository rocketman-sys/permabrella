import { and, count, desc, eq, gte, inArray, isNotNull, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { posts, threads, users } from "@/lib/db/schema";

import { eventWindow, type EventPeriod } from "./event-dates";
import { listingVisibility } from "./visibility";
import type { Area } from "@/lib/search/areas";
import { searchPostRegionVisibility } from "@/lib/search/region";
import { grantsClosingSoonVisibility } from "./grants";
import { ROOTS_RIVERS_GROUP_ID } from "./featured-groups";
import { availabilityRank, matchScore, postTextMatch, titleRelevance } from "@/lib/search/conditions";
import { normalizeSearchQuery } from "@/lib/search/filters";
import { isHomepageOpportunity } from "./home-feed";

type PostRow = typeof posts.$inferSelect;
type PostType = PostRow["type"];
type PostSource = PostRow["source"];
type Region = NonNullable<PostRow["region"]>;

export type PostWithAuthor = {
  post: typeof posts.$inferSelect;
  authorDisplay: string | null;
};

function authorLabel(
  displayName: string | null,
  username: string | null
): string | null {
  if (displayName?.trim()) return displayName.trim();
  if (username?.trim()) return username.trim();
  return null;
}

type PostListFilters = {
  type: PostType;
  period?: EventPeriod;
  region?: Area | null;
  view?: "current" | "past";
  query?: string;
};

function postListConditions(options: PostListFilters) {
  const conditions = [eq(posts.type, options.type), listingVisibility(options.view)];
  const query = normalizeSearchQuery(options.query);
  const textMatch = postTextMatch(query);
  if (textMatch) conditions.push(textMatch);
  if (options.region) {
    conditions.push(searchPostRegionVisibility(options.region));
  }
  if (options.type === "event" && options.period) {
    const {from, until} = eventWindow(options.period);
    conditions.push(gte(posts.eventDate, from), lt(posts.eventDate, until));
  }
  return and(...conditions);
}

export async function listPostsByType(options: PostListFilters & {
  limit?: number;
  offset?: number;
}): Promise<PostWithAuthor[]> {
  const limit = Math.min(options.limit ?? 60, 100);
  const query = normalizeSearchQuery(options.query);

  const orderBy = options.type === "event"
    ? [options.view === "past" ? sql`${posts.eventDate} desc nulls last` : sql`${posts.eventDate} asc nulls last`, desc(posts.updatedAt), posts.id]
    : [desc(posts.updatedAt)];
  if (options.type === "directory_entry") {
    orderBy.unshift(desc(sql`${posts.id} = ${ROOTS_RIVERS_GROUP_ID}`), availabilityRank);
    // Imported listings can share an update time; a unique tie-breaker keeps pages stable.
    orderBy.push(desc(posts.id));
  }
  if (query) orderBy.unshift(titleRelevance(posts.title, query), matchScore(query));

  const rows = await db
    .select({
      post: posts,
      displayName: users.displayName,
      username: users.username,
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(postListConditions(options))
    .orderBy(...orderBy)
    .limit(limit)
    .offset(options.offset ?? 0);

  return rows.map((r) => ({
    post: r.post,
    authorDisplay: authorLabel(r.displayName, r.username),
  }));
}

export const DIRECTORY_PAGE_SIZE = 12;

export async function listDirectoryPage(options: {
  region?: Area;
  query?: string;
  page: number;
}) {
  const filters = { type: "directory_entry" as const, region: options.region, query: options.query };
  const [{ total }] = await db.select({ total: count() }).from(posts).where(postListConditions(filters));
  const pageCount = Math.max(1, Math.ceil(total / DIRECTORY_PAGE_SIZE));
  const requestedPage = Number.isSafeInteger(options.page) && options.page > 0 ? options.page : 1;
  const page = Math.min(requestedPage, pageCount);
  const items = total ? await listPostsByType({ ...filters, limit: DIRECTORY_PAGE_SIZE, offset: (page - 1) * DIRECTORY_PAGE_SIZE }) : [];
  return { items, total, page, pageCount };
}

/**
 * Lists `news` posts. If the DB has not had migration `0004_post_type_news` applied,
 * the driver throws; we return an empty list so pages still render (fallback copy can show).
 */
export async function listNewsPostsSafe(options: {
  region?: Area | null;
  limit?: number;
  view?: "current" | "past";
}): Promise<PostWithAuthor[]> {
  try {
    return await listPostsByType({
      type: "news",
      region: options.region,
      limit: options.limit,
      view: options.view,
    });
  } catch (err) {
    console.warn(
      "[permabrella] News query failed — run `npm run db:migrate` (0004_post_type_news) if `post_type` lacks `news`.",
      err
    );
    return [];
  }
}

export async function listPostsByTypes(options: {
  types: PostType[];
  region?: Area | null;
  limit?: number;
  view?: "current" | "past";
}): Promise<PostWithAuthor[]> {
  const limit = Math.min(options.limit ?? 60, 100);
  if (!options.types.length) return [];

  const conditions = [
    inArray(posts.type, options.types),
    listingVisibility(options.view),
  ];
  if (options.region) {
    conditions.push(searchPostRegionVisibility(options.region));
  }

  const rows = await db
    .select({
      post: posts,
      displayName: users.displayName,
      username: users.username,
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(and(...conditions))
    .orderBy(desc(posts.updatedAt))
    .limit(limit);

  return rows.map((r) => ({
    post: r.post,
    authorDisplay: authorLabel(r.displayName, r.username),
  }));
}

export async function getActivePostById(
  id: string,
  type: PostType
): Promise<PostWithAuthor | null> {
  const rows = await db
    .select({
      post: posts,
      displayName: users.displayName,
      username: users.username,
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(
      and(eq(posts.id, id), eq(posts.type, type), inArray(posts.status, ["active", "expired"]))
    )
    .limit(1);

  if (!rows.length) return null;
  const r = rows[0];
  return {
    post: r.post,
    authorDisplay: authorLabel(r.displayName, r.username),
  };
}

export async function getActivePostByIdInTypes(
  id: string,
  types: PostType[]
): Promise<PostWithAuthor | null> {
  if (!types.length) return null;
  const rows = await db
    .select({
      post: posts,
      displayName: users.displayName,
      username: users.username,
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(and(eq(posts.id, id), inArray(posts.type, types), inArray(posts.status, ["active", "expired"])))
    .limit(1);

  if (!rows.length) return null;
  const r = rows[0];
  return {
    post: r.post,
    authorDisplay: authorLabel(r.displayName, r.username),
  };
}

type UserPostInput = {
  authorId: string;
  type: PostType;
  title: string;
  description: string;
  contactMethod?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  externalUrl?: string | null;
  imageUrl?: string | null;
  region?: Region | null;
  locationDetail?: string | null;
  eventDate?: Date | null;
  expiresAt?: Date | null;
  tags?: string[];
  metadata?: Record<string, unknown>;
};

function userPostValues(input: UserPostInput): typeof posts.$inferInsert {
  return {
    type: input.type,
    status: "active",
    source: "direct",
    title: input.title.trim(),
    description: input.description.trim(),
    contactMethod: input.contactMethod?.trim() || null,
    contactPhone: input.contactPhone?.trim() || null,
    contactEmail: input.contactEmail?.trim() || null,
    externalUrl: input.externalUrl?.trim() || null,
    imageUrl: input.imageUrl?.trim() || null,
    region: input.region ?? null,
    locationDetail: input.locationDetail?.trim() || null,
    eventDate: input.eventDate ?? null,
    expiresAt: input.expiresAt ?? null,
    tags: input.tags ?? [],
    metadata: input.metadata ?? {},
    authorId: input.authorId,
  };
}

export async function createUserPost(input: UserPostInput): Promise<string> {
  const [row] = await db.insert(posts).values(userPostValues(input)).returning({ id: posts.id });
  return row.id;
}

// One insert gives each confirmed date a distinct calendar ID and prevents partial series.
export async function createEventDates(input: Omit<UserPostInput, "type" | "eventDate">, dates: readonly (Date | null)[], frequency: string) {
  const seriesId = crypto.randomUUID();
  const rows = dates.map((eventDate, index) => ({
    ...userPostValues({ ...input, eventDate, type: "event" }),
    id: crypto.randomUUID(),
    metadata: dates.length > 1 ? { seriesId, frequency, seriesIndex: index + 1, seriesSize: dates.length } : {},
  }));
  await db.insert(posts).values(rows);
  return rows[0].id;
}

export async function upsertImportedEvent(input: {
  externalId: string;
  source: Extract<PostSource, "eventbrite" | "humanitix">;
  title: string;
  description: string;
  eventDate: Date | null;
  externalUrl: string;
  imageUrl: string | null;
  locationDetail: string | null;
  region: Region | null;
  metadata: Record<string, unknown>;
}): Promise<"inserted" | "updated"> {
  const existing = await db
    .select({ id: posts.id })
    .from(posts)
    .where(
      and(
        eq(posts.externalId, input.externalId),
        eq(posts.source, input.source)
      )
    )
    .limit(1);

  const now = new Date();

  if (existing.length) {
    await db
      .update(posts)
      .set({
        title: input.title,
        description: input.description,
        eventDate: input.eventDate,
        externalUrl: input.externalUrl,
        imageUrl: input.imageUrl,
        locationDetail: input.locationDetail,
        region: input.region,
        metadata: input.metadata,
        updatedAt: now,
      })
      .where(eq(posts.id, existing[0].id));
    return "updated";
  }

  await db.insert(posts).values({
    type: "event",
    status: "active",
    source: input.source,
    title: input.title,
    description: input.description,
    eventDate: input.eventDate,
    externalUrl: input.externalUrl,
    imageUrl: input.imageUrl,
    locationDetail: input.locationDetail,
    region: input.region,
    externalId: input.externalId,
    metadata: input.metadata,
    authorId: null,
  });
  return "inserted";
}

export async function listGrantsClosingSoon(options: { region?: Area; now?: Date } = {}) {
  return db.select().from(posts)
    .where(and(
      grantsClosingSoonVisibility(options.now),
      options.region ? searchPostRegionVisibility(options.region) : undefined,
    ))
    .orderBy(posts.expiresAt, posts.title);
}

export async function listRecentForFeed(options: { region?: Area }) {
  const now = new Date();
  const [events, candidates, grants] = await Promise.all([
    listPostsByType({ type: "event", region: options.region, period: "week", limit: 3 }),
    listPostsByTypes({ types: ["offering", "wanted", "land_available", "land_wanted"], region: options.region, limit: 60 }),
    listGrantsClosingSoon({ region: options.region, now }),
  ]);
  const opportunities = candidates.filter(({ post }) => isHomepageOpportunity(post, now)).slice(0, 2);
  const funding = grants.slice(0, 2).map((post) => ({ post, authorDisplay: null }));
  return { events: events.filter(({ post }) => post.eventDate !== null), opportunities, funding };
}

/**
 * Count scheduled events and grants separately from undated resources and directories.
 */
export async function getHeroStats(): Promise<{
  communityGroups: number;
  discussions: number;
  events: number;
  grants: number;
}> {
  const [growersRow, threadsRow, eventsRow, grantsRow] = await Promise.all([
    db
      .select({ n: count() })
      .from(posts)
      .where(
        and(eq(posts.type, "directory_entry"), listingVisibility())
      ),
    db
      .select({ n: count() })
      .from(threads),
    db
      .select({ n: count() })
      .from(posts)
      .where(and(eq(posts.type, "event"), listingVisibility(), isNotNull(posts.eventDate))),
    db
      .select({ n: count() })
      .from(posts)
      .where(and(eq(posts.type, "grant"), listingVisibility(), sql`coalesce(${posts.metadata}->>'statusLabel','') <> 'Ongoing resource'`)),
  ]);

  return {
    communityGroups: Number(growersRow[0]?.n ?? 0),
    discussions: Number(threadsRow[0]?.n ?? 0),
    events: Number(eventsRow[0]?.n ?? 0),
    grants: Number(grantsRow[0]?.n ?? 0),
  };
}

/** A retained duplicate can point to an active canonical directory entry. */
export async function getDirectoryCanonicalId(id: string): Promise<string | null> {
  if (!/^[a-f0-9-]{36}$/.test(id)) return null;
  const [row] = await db.select({ metadata: posts.metadata }).from(posts)
    .where(and(eq(posts.id, id), eq(posts.type, "directory_entry"), eq(posts.status, "removed"))).limit(1);
  const canonical = row?.metadata.canonicalDirectoryId;
  if (typeof canonical !== "string" || !/^[a-f0-9-]{36}$/.test(canonical) || canonical === id) return null;
  return await getActivePostById(canonical, "directory_entry") ? canonical : null;
}

export async function listLandConnectNetworks(region?: Area) {
  const rows = await db.select({ post: posts, authorDisplay: sql<null>`null` }).from(posts)
    .where(and(eq(posts.type, "directory_entry"), listingVisibility(), sql`${posts.metadata}->>'landConnectCategory' = 'network'`, region ? searchPostRegionVisibility(region) : undefined));
  return rows;
}
