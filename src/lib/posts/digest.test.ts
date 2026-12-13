import assert from "node:assert/strict";
import test from "node:test";
import { digestEventDate, dueThisWeek } from "./digest";
import { eventWindow } from "./event-dates";
import { listingFreshness } from "./freshness";

test("a date-only grant on the last day is included, an exact deadline next week is excluded", () => {
  const { from, until } = eventWindow("week", new Date("2026-12-13T02:00Z"));
  assert.equal(
    dueThisWeek({ expiresAt: until, metadata: { deadlineDate: "2026-12-19" } }, from, until),
    true,
  );
  assert.equal(dueThisWeek({ expiresAt: until, metadata: {} }, from, until), false);
  assert.equal(dueThisWeek({ expiresAt: null, metadata: {} }, from, until), false);
});
test("custom labels retain local event dates without assuming a time", () => {
  const now = new Date("2026-12-13T02:00Z");
  const post = {
    type: "event" as const,
    status: "active" as const,
    updatedAt: now,
    createdAt: now,
    expiresAt: null,
    eventDate: new Date("2026-12-16T22:30Z"),
    metadata: { listingLabel: "School holidays", eventTimeConfirmed: false },
  };
  const summary = listingFreshness(post, now);
  assert.equal(summary.label, "School holidays");
  assert.match(summary.note, /17 Dec/);
  assert.match(digestEventDate(post), /17 Dec.*Check time/);
  assert.match(digestEventDate({ ...post, metadata: {} }), /17 Dec.*9:30/);
});
