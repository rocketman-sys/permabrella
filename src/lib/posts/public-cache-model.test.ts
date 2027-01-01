import test from "node:test";
import assert from "node:assert/strict";
import { decodeBrowseRows, encodeBrowseRows, snapshotFresh } from "./public-cache-model";
import type { PostWithAuthor } from "./service";

test("cache round-trips dates and strips fields not needed by public browse cards", () => {
  const when = new Date("2027-01-04T01:00:00.000Z");
  const row: PostWithAuthor = {
    post: { id: "test-id", type: "event", status: "active", source: "direct",
      title: "Public test event", description: "A public listing", contactMethod: "private",
      contactPhone: "private", contactEmail: "private@example.invalid", externalUrl: null, imageUrl: null,
      region: null, locationDetail: null, eventDate: when, expiresAt: null, externalId: "hidden",
      tags: [], metadata: { eventTimeConfirmed: true }, authorId: "hidden", moderatedById: "hidden",
      createdAt: when, updatedAt: when },
    authorDisplay: "hidden@example.invalid",
  };
  const encoded = JSON.parse(JSON.stringify(encodeBrowseRows([row])));
  const decoded = decodeBrowseRows(encoded)[0];
  assert.equal(decoded.post.eventDate?.toISOString(), when.toISOString());
  assert.equal(decoded.post.createdAt.toISOString(), when.toISOString());
  assert.equal(decoded.post.updatedAt.toISOString(), when.toISOString());
  assert.equal(decoded.post.expiresAt, null);
  assert.equal(decoded.post.title, row.post.title);
  assert.deepEqual(decoded.post.metadata, row.post.metadata);
  assert.equal(decoded.post.contactEmail, null);
  assert.equal(decoded.post.authorId, null);
  assert.equal(decoded.authorDisplay, null);
  assert.equal(JSON.stringify(encoded).includes("private@example.invalid"), false);
});
test("never use an over-age, invalid, future or previous NSW calendar-day snapshot", () => {
  const now = Date.parse("2027-01-02T00:15:00Z");
  assert.equal(snapshotFresh(now - 899_999, now), true);
  assert.equal(snapshotFresh(now - 900_001, now), false);
  assert.equal(snapshotFresh(now + 1, now), false);
  assert.equal(snapshotFresh(NaN, now), false);
  const midnight = Date.parse("2027-01-02T13:00:00Z");
  assert.equal(snapshotFresh(midnight - 60_000, midnight + 60_000), false);
});
