import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { getHeroStats, listDirectoryPage, listGrantsClosingSoon, listPostsByType } from "./service";
import { PUBLIC_BROWSE_REVALIDATE, snapshotFresh, encodeBrowseRows, decodeBrowseRows, encodeBrowsePost, decodeBrowsePost } from "./public-cache-model";

const listingsTag = "perma-public-browse-v1";
const statsTag = "perma-public-stats-v1";
const options = { revalidate: PUBLIC_BROWSE_REVALIDATE, tags: [listingsTag] };
const cacheStats = unstable_cache(async () => ({ readAt: Date.now(), value: await getHeroStats() }),
  ["perma-public-hero-stats-v1"], { revalidate: PUBLIC_BROWSE_REVALIDATE, tags: [statsTag] });
const loadEvents = () => listPostsByType({ type: "event", limit: 100 });
const cacheEvents = unstable_cache(async () => ({ readAt: Date.now(), value: encodeBrowseRows(await loadEvents()) }),
  ["perma-public-default-events-v1"], options);
const loadGrants = async () => {
  const now = new Date();
  const [items, deadlines] = await Promise.all([
    listPostsByType({ type: "grant", limit: 100 }), listGrantsClosingSoon({ now }),
  ]);
  return {items, deadlines};
};
const cacheGrants = unstable_cache(async () => {
  const readAt = Date.now();
  const {items, deadlines} = await loadGrants();
  return {readAt, value: {items: encodeBrowseRows(items), deadlines: deadlines.map(encodeBrowsePost)}};
}, ["perma-public-default-grants-v1"], options);
const loadDirectory = () => listDirectoryPage({page: 1});
const cacheDirectory = unstable_cache(async () => {
  const readAt = Date.now();
  const result = await loadDirectory();
  return {readAt, value: {...result, items: encodeBrowseRows(result.items)}};
}, ["perma-public-default-directory-v1"], options);

// Next's cache can serve a stale copy while revalidating; never return an over-age
// copy. Filtered searches, detail pages, API responses and membership/auth remain live.
export async function browseHeroStats() {
  const result = await cacheStats();
  return snapshotFresh(result.readAt) ? result.value : getHeroStats();
}
export async function browseDefaultEvents() {
  const result = await cacheEvents();
  return snapshotFresh(result.readAt) ? decodeBrowseRows(result.value) : loadEvents();
}
export async function browseDefaultGrants() {
  const result = await cacheGrants();
  return snapshotFresh(result.readAt)
    ? {items: decodeBrowseRows(result.value.items), deadlines: result.value.deadlines.map(decodeBrowsePost)}
    : loadGrants();
}
export async function browseDefaultDirectory() {
  const result = await cacheDirectory();
  return snapshotFresh(result.readAt)
    ? {...result.value, items: decodeBrowseRows(result.value.items)} : loadDirectory();
}
export function invalidatePublicStats() {
  revalidateTag(statsTag, {expire: 0});
}
export function invalidatePublicBrowse() {
  revalidateTag(listingsTag, {expire: 0});
  invalidatePublicStats();
}
