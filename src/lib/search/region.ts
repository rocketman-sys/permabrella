import { and, eq, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { posts, threads } from "@/lib/db/schema";
import { REGIONS } from "@/lib/regions";
import { districts, onlinePattern, regionalPattern, townsIn, type Area } from "./areas";

export function threadArea(area: Area) {
  return inArray(threads.region, [...townsIn(area)]);
}

export function searchPostRegionVisibility(area: Area) {
  const district = districts.find((d) => d.value === area);
  const towns = [...townsIn(area)];
  const matches = (pattern: string) => sql`${posts.locationDetail} ~* ${"\\m(" + pattern + ")\\M"}`;
  const grant = eq(posts.type, "grant");
  // Eligibility comes from the grant record, never from the provider's street address.
  const broad = and(
    grant,
    sql`${posts.metadata}->'eligibleRegions' @> ${JSON.stringify(REGIONS.filter((r) => r.value !== "other").map((r) => r.value))}::jsonb`,
  );
  if (area === "online") return matches(onlinePattern);
  if (area === "regional") return or(broad, and(ne(posts.type, "grant"), matches(regionalPattern)))!;
  return or(
    inArray(posts.region, towns),
    ...towns.map((town) =>
      and(grant, sql`${posts.metadata}->'eligibleRegions' @> ${JSON.stringify([town])}::jsonb`),
    ),
    area === "clarence_valley" ? broad : undefined,
    district
      ? and(
          ne(posts.type, "grant"),
          or(eq(posts.region, "other"), isNull(posts.region)),
          matches(district.places),
        )
      : undefined,
  )!;
}
