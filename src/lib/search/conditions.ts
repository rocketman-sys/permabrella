import { and, ilike, or, sql, type SQL } from "drizzle-orm";
import { posts, threads, topics } from "@/lib/db/schema";
import { normalizeSearchQuery, searchPattern } from "./filters";
import { restoration } from "./synonyms";

// Keep names and literal wildcard characters intact. Ignore filler words only if
// there is something more specific to search for.
export function concepts(query: string): string[][] {
  const words = normalizeSearchQuery(query)
    .replace(/\br\s*&\s*rc\b|\brrc\b/gi, "Roots Rivers")
    .replace(/\bbush\s+regen\b/gi, "regeneration")
    .split(/[\s,;:&()?!]+/)
    .filter(Boolean);
  const specific = words.filter(
    (w) =>
      !/^(a|an|the|and|for|in|at|near|around|me|my|of|find|show|where|can|i|local|please|to|with|looking|some|any)$/i.test(
        w,
      ),
  );
  const terms = specific.length ? specific : words.length ? words : query.trim() ? [query.trim()] : [];
  return [...new Set(terms)].slice(0, 12).map((word) => {
    const base = word.replace(/ies$/i, "y").replace(/([a-z]{3,}[^sui])s$/i, "$1");
    if (/^mullum(bimby)?$/i.test(base)) return ["Mullum"];
    if (/^compost(ing)?$/i.test(base)) return ["compost", "organic waste", "resource recovery"];
    if (/^(regen|regeneration|regenerative|regenerating|restoration|revegetation)$/i.test(base))
      return restoration;
    if (/^(funding|grant)$/i.test(base)) return ["grant", "funding"];
    if (/^exchange$/i.test(base)) return ["exchange", "swap"];
    if (/^(gardening|garden)$/i.test(base)) return ["garden"];
    if (/^(organis|organiz)(er|ation)$/i.test(base)) return [base.replace("z", "s"), base.replace("s", "z")];
    return base !== word && !word.toLowerCase().includes(base.toLowerCase()) ? [word, base] : [base];
  });
}

function matches(query: string, fields: SQL[]) {
  return and(
    ...concepts(query).map((variants) =>
      or(...variants.map((term) => or(...fields.map((field) => sql`${field} ilike ${searchPattern(term)}`)))),
    ),
  );
}

const regionText = sql`replace(${posts.region}::text, '_', ' ')`;
export function postTextMatch(query: string) {
  return matches(query, [
    sql`${posts.title}`,
    sql`${posts.description}`,
    sql`${posts.locationDetail}`,
    regionText,
    sql`case when ${posts.type}='grant' then concat_ws(' ', 'grant', ${posts.metadata}->>'bestFor', ${posts.metadata}->>'eligibilitySummary', ${posts.metadata}->>'whoCanApply')
      when ${posts.type}='event' then 'event'
      when ${posts.type}='directory_entry' then 'group'
      when ${posts.type} in ('offering','wanted') then concat_ws(' ', 'exchange',
        case when ${posts.type}='wanted' then 'request wanted' when ${posts.metadata}->>'exchangeTerms'='swap' then 'swap' else 'offer' end,
        ${posts.metadata}->>'exchangeCategory', ${posts.metadata}->>'exchangeTerms', ${posts.metadata}->>'exchangeReturn') end`,
  ]);
}

export function threadTextMatch(query: string) {
  return matches(query, [
    sql`${threads.title}`,
    sql`${threads.body}`,
    sql`${topics.name}`,
    sql`replace(${threads.region}::text, '_', ' ')`,
  ]);
}

export function matchScore(query: string, discussion = false) {
  const scores = concepts(query).map((variants) => {
    const title = or(
      ...variants.map((v) => ilike(discussion ? threads.title : posts.title, searchPattern(v))),
    );
    if (discussion) return sql`case when ${title} then 3 else 0 end`;
    const location = or(
      ...variants.map((v) =>
        or(ilike(posts.locationDetail, searchPattern(v)), sql`${regionText} ilike ${searchPattern(v)}`),
      ),
    );
    return sql`case when ${title} then 3 when ${location} then 2 else 0 end`;
  });
  return scores.length ? sql`(${sql.join(scores, sql` + `)}) desc` : sql`null::int`;
}

// Keep historic records accessible without promoting them above active groups.
export const availabilityRank = sql`case
  when ${posts.metadata}->>'listingLabel' ~* 'historical|activity unconfirmed|closed|inactive'
    or ${posts.description} ~* '^historical ' then 2
  when ${posts.metadata}->>'communityEdited' = 'true'
    or nullif(${posts.metadata}->>'verificationNote','') is not null then 1
  else 0 end`;

/** A name match should come before a mention buried in a description. */
export function titleRelevance(title: typeof posts.title, query: string) {
  const q = normalizeSearchQuery(query);
  return sql`case when lower(${title}) = lower(${q}) then 0 when ${title} ilike ${searchPattern(q)} then 1 else 2 end`;
}
