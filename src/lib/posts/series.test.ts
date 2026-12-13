import assert from "node:assert/strict";
import test from "node:test";
import { eventSchedule, seriesLabel } from "./series";
test("a single event can be undated, recurring gatherings require confirmed dates", () => {
  assert.deepEqual(eventSchedule("", "once", "").dates, [null]);
  for (const [d, f, n] of [
    ["", "weekly", "3"],
    ["2027-02-30T10:00", "once", "1"],
    ["2027-01-31T10:00", "monthly", "2"],
    ["2027-01-01T10:00", "weekly", "1"],
    ["2027-01-01T10:00", "weekly", "9"],
    ["2027-01-01T10:00", "weekly", "2.5"],
    ["2027-01-01T10:00", "constructor", "3"],
  ]) {
    assert.ok(eventSchedule(d, f, n).error);
  }
  assert.equal(seriesLabel({ frequency: "weekly" }), null);
  assert.equal(seriesLabel({ frequency: "weekly", seriesId: "fixture" }), "Weekly");
});
test("weekly events stay at the same NSW time through daylight saving", () => {
  assert.deepEqual(
    eventSchedule("2027-03-28T10:30", "weekly", "3").dates?.map((d) => d?.toISOString()),
    ["2027-03-27T23:30:00.000Z", "2027-04-04T00:30:00.000Z", "2027-04-11T00:30:00.000Z"],
  );
  assert.ok(eventSchedule("2027-09-26T02:30", "weekly", "2").error);
});
test("fortnightly dates and monthly dates cross the year correctly", () => {
  assert.equal(
    eventSchedule("2026-12-28T11:00", "fortnightly", "2").dates?.[1]?.toISOString(),
    "2027-01-11T00:00:00.000Z",
  );
  assert.equal(
    eventSchedule("2026-12-28T11:00", "monthly", "3").dates?.[2]?.toISOString(),
    "2027-02-28T00:00:00.000Z",
  );
});
