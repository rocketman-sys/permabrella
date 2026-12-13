import { redirect } from "next/navigation";
import { normalizeSearchQuery, parseSection, type SearchParam } from "@/lib/search/filters";
import { parseArea } from "@/lib/search/areas";

export default async function Helper({
  searchParams,
}: {
  searchParams: Promise<{ q?: SearchParam; category?: SearchParam; region?: string }>;
}) {
  const { q, region, category } = await searchParams;
  const params = new URLSearchParams();
  const query = normalizeSearchQuery(q);
  if (parseSection(category) !== "all") params.set("section", parseSection(category));
  if (query) params.set("q", query);
  if (region && parseArea(region)) params.set("region", region);
  redirect(params.size ? `/search?${params}` : "/search");
}
