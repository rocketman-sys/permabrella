import { strict as assert } from "node:assert";
import test from "node:test";
import { concepts } from "./conditions";
import { parseArea, placeLabel, townsIn } from "./areas";
import { parseSection } from "./filters";
import { isMetric } from "../engagement";

test("familiar query variants use the same concepts", () => {
  for (const [a, b] of [
    ["Mullum garden", "Mullumbimby gardens"],
    ["Roots and Rivers", "Roots & Rivers"],
    ["Roots & Rivers", "RRC"],
    ["seed swaps", "seed swap"],
    ["gardening near Mullum", "garden Mullum"],
  ]) {
    assert.deepEqual(concepts(a), concepts(b));
  }
  assert.ok(concepts("composting")[0].includes("compost"));
  assert.ok(concepts("bush regen")[0].includes("landcare"));
});
test("areas are search filters and retain existing town links", () => {
  assert.equal(parseArea("made_up"), undefined);
  assert.deepEqual(townsIn("byron_shire"), ["byron_bay", "mullumbimby", "bangalow", "federal"]);
  assert.deepEqual(townsIn("federal"), ["federal"]);
  const location = (locationDetail: string) => placeLabel({ region: "other", locationDetail, metadata: {} });
  assert.equal(location("Plum Tree Pocket Road Burringbar"), "Tweed Shire");
  assert.equal(location("Coorabell, NSW"), "Byron Shire");
  assert.equal(location("Online (Zoom)"), "Online");
  assert.equal(location("Wooloweyah"), "Clarence Valley");
  assert.equal(location("Northern Rivers, NSW"), "Region-wide");
});
test("only known sections and aggregate metric names are accepted", () => {
  assert.equal(parseSection(["groups", "exchange"]), "groups");
  assert.equal(parseSection("constructor"), "all");
  assert.equal(isMetric("calendar"), true);
  for (const invalid of [null, "calendar?name=example", "constructor", "__proto__", "private query"])
    assert.equal(isMetric(invalid), false);
});
