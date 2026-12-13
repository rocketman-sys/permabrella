import test from "node:test";
import { strict as assert } from "node:assert";
import { concepts } from "@/lib/search/conditions";
import { isPastListing, listingFreshness } from "@/lib/posts/freshness";
import { authPageHref } from "@/lib/auth/return-path";
import { exchangeFilters, exchangeWhere, type ExchangeParams } from "./queries";
import { neon } from "@neondatabase/serverless";
import { PgDialect } from "drizzle-orm/pg-core";
import { exchangeInfo, newListingUrl } from "./options";
import { parseExchange } from "./validation";

const now = new Date("2026-12-13T00:00:00Z");
function parse(fields: Record<string, string> = {}) {
  const data = new FormData();
  for (const [k, v] of Object.entries({
    intent: "offer",
    category: "seeds",
    terms: "gift",
    region: "mullumbimby",
    title: " Butter beans ",
    description: "Pick up on Saturday",
    contactEmail: "neighbour@example.org",
    publicContact: "yes",
    ...fields,
  }))
    data.set(k, v);
  return parseExchange(data, now);
}
test("legacy posts keep their intent without invented terms or categories", () => {
  assert.equal(exchangeInfo({ type: "wanted", metadata: {} })?.summary, "Request");
  assert.equal(exchangeInfo({ type: "offering", metadata: {} })?.summary, "Offer");
  assert.equal(exchangeInfo({ type: "grant", metadata: {} }), null);
});
test("offers default to 30 days and requests can specify a Sydney expiry", () => {
  const offer = parse();
  assert.ok(offer.ok);
  assert.equal(offer.listing.title, "Butter beans");
  assert.equal(offer.listing.expiresAt.toISOString(), "2027-01-12T00:00:00.000Z");
  assert.equal(exchangeInfo(offer.listing)?.summary, "Offer · Gift · Seeds & seedlings");
  const request = parse({ intent: "request", terms: "borrow", expiresAt: "2026-12-24T12:00" });
  assert.ok(request.ok);
  assert.equal(request.listing.type, "wanted");
  assert.equal(request.listing.expiresAt.toISOString(), "2026-12-24T01:00:00.000Z");
});
test("a swap describes both sides and stays distinct from an offer", () => {
  const swap = { intent: "swap", terms: "swap" };
  assert.equal(parse(swap).ok, false);
  const result = parse({ ...swap, inReturn: "  Herbs " });
  assert.ok(result.ok);
  assert.equal(exchangeInfo(result.listing)?.wanted, "Herbs");
  assert.equal(exchangeInfo(result.listing)?.intent, "swap");
  assert.deepEqual(concepts("swaps"), [["swap"]]);
  assert.equal(
    new URL(authPageHref("login", newListingUrl("swap")), "https://www.permabrella.org").searchParams.get(
      "callbackUrl",
    ),
    "/offerings/new?intent=swap",
  );
});
test("rejects incomplete listings, invalid terms, unsafe links and missing consent", () => {
  for (const [key, value] of Object.entries({
    terms: "swap",
    category: "constructor",
    intent: "__proto__",
    title: " ",
    description: "x".repeat(3001),
    region: "other",
    contactEmail: "",
    publicContact: "",
    contactPhone: "123",
    imageUrl: "data:text/html,abc",
    externalUrl: "javascript:void(0)",
    expiresAt: "2026-12-12T08:00",
  }))
    assert.equal(parse({ [key]: value }).ok, false, key);
  assert.equal(parse({ category: "free", terms: "paid" }).ok, false);
  assert.equal(parse({ contactEmail: "", externalUrl: "https://example.org" }).ok, true);
});
test("expiry and completion apply at the boundary; renewal is clearly attributed", () => {
  const offer = parse();
  assert.ok(offer.ok);
  const post = {
    ...offer.listing,
    status: "active" as const,
    createdAt: now,
    updatedAt: now,
    eventDate: null,
    metadata: { ...offer.listing.metadata, confirmedAt: now.toISOString() },
  };
  assert.equal(isPastListing(post, post.expiresAt), true);
  assert.match(listingFreshness(post, now).note, /Confirmed by the poster/);
  assert.match(
    listingFreshness(
      { ...post, status: "expired", metadata: { ...post.metadata, exchangeClosed: true } },
      now,
    ).label,
    /Completed/,
  );
});
test("invalid filters do not leak into links or create contradictory terms", () => {
  assert.equal(exchangeFilters({ intent: "offer", terms: "swap" }).terms, undefined);
  assert.equal(exchangeFilters({ intent: "swap", terms: "paid" }).terms, undefined);
  assert.deepEqual(
    exchangeFilters({
      category: "toString",
      region: "bogus",
      intent: "constructor",
      view: "deleted",
      q: ["  tomato   plants  ", "other"],
    }),
    {
      q: "tomato plants",
      intent: undefined,
      region: undefined,
      category: undefined,
      terms: undefined,
      view: "current",
    },
  );
});

test(
  "Exchange filters combine without leaking pending, removed, expired or other sections",
  { skip: !process.env.DATABASE_URL },
  async () => {
    const sql = neon(process.env.DATABASE_URL!);
    // Read-only rows local to this query. Never write sample listings to the site.
    const fixture = `with sample(id,type,status,metadata,expires_at) as (values
    ('offer','offering','active','{"exchangeTerms":"gift","exchangeCategory":"seeds"}'::jsonb,null::timestamp),
    ('swap','offering','active','{"exchangeTerms":"swap","exchangeCategory":"seeds","exchangeReturn":"herbs"}',null),
    ('request','wanted','active','{}',null),
    ('complete','offering','expired','{}',null),
    ('lapsed','offering','active','{}','2026-12-13 00:00'),
    ('private','wanted','pending_moderation','{}',null),
    ('hidden','offering','removed','{}',null),
    ('event','event','active','{}',null)
  ), posts as (select *, 'mullumbimby' as region, 'garden' as title, 'garden' as description, null::text as location_detail, null::timestamp as event_date from sample) select id from posts where `;
    async function ids(params: ExchangeParams) {
      const q = new PgDialect().sqlToQuery(exchangeWhere(exchangeFilters(params), now)!);
      const rows = await sql.query(fixture + q.sql + " order by id", q.params);
      return rows.map((r) => r.id);
    }
    assert.deepEqual(await ids({}), ["offer", "request", "swap"]);
    assert.deepEqual(await ids({ view: "past" }), ["complete", "lapsed"]);
    assert.deepEqual(await ids({ intent: "offer" }), ["offer"]);
    assert.deepEqual(await ids({ intent: "request" }), ["request"]);
    assert.deepEqual(await ids({ intent: "swap", region: "byron_shire", q: "herbs", category: "seeds" }), [
      "swap",
    ]);
    assert.deepEqual(await ids({ q: "swap" }), ["swap"]);
    assert.deepEqual(await ids({ terms: "gift", region: "tweed" }), []);
  },
);
