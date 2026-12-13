import assert from "node:assert/strict";
import test from "node:test";
import { eventWindow, eventKind } from "./event-dates";

test("Sydney today follows local midnight through both clock changes", () => {
  for (const [iso, hours] of [
    ["2026-10-04T03:00Z", 23],
    ["2026-04-05T03:00Z", 25],
  ] as const) {
    const { from, until } = eventWindow("today", new Date(iso));
    assert.equal((+until - +from) / 3600000, hours);
  }
});
test("weekends include only the remaining Saturday and Sunday", () => {
  const saturday = eventWindow("weekend", new Date("2026-12-09T03:00Z"));
  const sunday = eventWindow("weekend", new Date("2026-12-13T02:00Z"));
  assert.equal(saturday.from.toISOString(), "2026-12-11T13:00:00.000Z");
  assert.equal(sunday.from.toISOString(), "2026-12-12T13:00:00.000Z");
  assert.equal(+saturday.until, +sunday.until);
  assert.equal(sunday.until.toISOString(), "2026-12-13T13:00:00.000Z");
});
test("month ends on January 1 and next seven days include today", () => {
  const now = new Date("2026-12-30T15:00:00Z");
  assert.equal(eventWindow("month", now).until.toISOString(), "2026-12-31T13:00:00.000Z");
  assert.equal(eventWindow("week", now).until.toISOString(), "2027-01-06T13:00:00.000Z");
});
test("regular and self-paced resources never acquire made-up dates", () => {
  const empty = { eventDate: null, metadata: {} };
  assert.equal(eventKind(empty), "undated");
  assert.equal(eventKind({ ...empty, title: "WildSpace Permaculture nursery" }), "nursery");
  assert.equal(eventKind({ ...empty, metadata: { eventKind: "recording" } }), "recording");
  assert.equal(eventKind({ ...empty, description: "Every Tuesday morning" }), "regular");
  assert.equal(eventKind({ ...empty, title: "Nursery tour", eventDate: new Date() }), "dated");
});
