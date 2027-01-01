import type { PostWithAuthor } from "./service";
import { sydneyDayStart } from "./dates";

// Shared data cache is only for public browse cards, never the full API/detail record.
type Post = PostWithAuthor["post"];
type CachedPost = Omit<Post, "eventDate" | "expiresAt" | "createdAt" | "updatedAt"> & {
  eventDate: string | null; expiresAt: string | null; createdAt: string; updatedAt: string;
};
export const PUBLIC_BROWSE_REVALIDATE = 600;
export const PUBLIC_BROWSE_MAX_AGE = 900_000;
export function snapshotFresh(readAt: number, now = Date.now()) {
  return Number.isFinite(readAt) && now >= readAt && now - readAt <= PUBLIC_BROWSE_MAX_AGE
    && sydneyDayStart(new Date(readAt)).getTime() === sydneyDayStart(new Date(now)).getTime();
}
export function encodeBrowsePost(post: Post): CachedPost {
  return {
    ...post, contactMethod: null, contactPhone: null, contactEmail: null,
    authorId: null, moderatedById: null, externalId: null,
    eventDate: post.eventDate?.toISOString() ?? null, expiresAt: post.expiresAt?.toISOString() ?? null,
    createdAt: post.createdAt.toISOString(), updatedAt: post.updatedAt.toISOString(),
  };
}
export function decodeBrowsePost(post: CachedPost): Post {
  return { ...post, eventDate: post.eventDate ? new Date(post.eventDate) : null,
    expiresAt: post.expiresAt ? new Date(post.expiresAt) : null,
    createdAt: new Date(post.createdAt), updatedAt: new Date(post.updatedAt) };
}
export function encodeBrowseRows(rows: PostWithAuthor[]) {
  return rows.map(({ post, authorDisplay }) => ({
    post: encodeBrowsePost(post), authorDisplay: authorDisplay?.includes("@") ? null : authorDisplay,
  }));
}
export function decodeBrowseRows(rows: ReturnType<typeof encodeBrowseRows>): PostWithAuthor[] {
  return rows.map(({post, authorDisplay}) => ({post: decodeBrowsePost(post), authorDisplay}));
}
