import { and, desc, eq, inArray, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { posts, threads, topics, users } from "@/lib/db/schema";
import type { Area } from "./areas";
import { availabilityRank, matchScore, postTextMatch, threadTextMatch, titleRelevance } from "./conditions";

import { listingVisibility } from "@/lib/posts/visibility";
import type { FreshnessPost } from "@/lib/posts/freshness";
import { searchPostRegionVisibility, threadArea } from "./region";

import type { Section } from "./filters";

const sectionTypes = {
  groups: ["directory_entry"],
  events: ["event"],
  grants: ["grant"],
  land: ["land_available", "land_wanted"],
  exchange: ["offering", "wanted"],
  news: ["news"],
} as const;

export type SearchFilters = {
  section?: Section;
  query: string;
  region?: Area;
  topicSlug?: string;
};

export type SearchPostRow = FreshnessPost & {
  id: string;
  type: typeof posts.$inferSelect.type;
  title: string;
  description: string;
  locationDetail: string | null;
  region: typeof posts.$inferSelect.region;
  createdAt: Date;
};

export type SearchThreadRow = {
  id: string;
  title: string;
  body: string;
  region: typeof threads.$inferSelect.region;
  createdAt: Date;
  lastActivityAt: Date;
  topicSlug: string;
  topicName: string;
  authorDisplay: string | null;
};

export type GlobalSearchResults = {
  posts: SearchPostRow[];
  threads: SearchThreadRow[];
};

function authorLabel(displayName: string | null, username: string | null): string | null {
  if (displayName?.trim()) return displayName.trim();
  if (username?.trim()) return username.trim();
  return null;
}

export async function runGlobalSearch(filters: SearchFilters): Promise<GlobalSearchResults> {
  const q = filters.query.trim();

  const postConditions: SQL[] = [listingVisibility()];
  const threadConditions: SQL[] = [];
  if (q) {
    postConditions.push(postTextMatch(q)!);
    threadConditions.push(threadTextMatch(q)!);
  }

  if (filters.region) {
    postConditions.push(searchPostRegionVisibility(filters.region));
    threadConditions.push(threadArea(filters.region));
  }

  if (filters.topicSlug) {
    threadConditions.push(eq(topics.slug, filters.topicSlug));
  }

  const section = filters.section ?? "all";
  if (section !== "all" && section !== "discussions")
    postConditions.push(inArray(posts.type, [...sectionTypes[section]]));

  const [postRows, threadRows] = await Promise.all([
    section === "discussions"
      ? []
      : db
          .select({
            id: posts.id,
            type: posts.type,
            title: posts.title,
            description: posts.description,
            locationDetail: posts.locationDetail,
            region: posts.region,
            createdAt: posts.createdAt,
            updatedAt: posts.updatedAt,
            status: posts.status,
            eventDate: posts.eventDate,
            expiresAt: posts.expiresAt,
            metadata: posts.metadata,
          })
          .from(posts)
          .where(and(...postConditions))
          .orderBy(
            titleRelevance(posts.title, q),
            matchScore(q),
            availabilityRank,
            desc(posts.updatedAt),
            posts.id,
          )
          .limit(40),
    section !== "all" && section !== "discussions"
      ? []
      : db
          .select({
            id: threads.id,
            title: threads.title,
            body: threads.body,
            region: threads.region,
            createdAt: threads.createdAt,
            lastActivityAt: threads.lastActivityAt,
            topicSlug: topics.slug,
            topicName: topics.name,
            displayName: users.displayName,
            username: users.username,
          })
          .from(threads)
          .innerJoin(topics, eq(threads.topicId, topics.id))
          .innerJoin(users, eq(threads.authorId, users.id))
          .where(and(...threadConditions))
          .orderBy(matchScore(q, true), desc(threads.lastActivityAt), threads.id)
          .limit(40),
  ]);

  return {
    posts: postRows,
    threads: threadRows.map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      region: r.region,
      createdAt: r.createdAt,
      lastActivityAt: r.lastActivityAt,
      topicSlug: r.topicSlug,
      topicName: r.topicName,
      authorDisplay: authorLabel(r.displayName, r.username),
    })),
  };
}
