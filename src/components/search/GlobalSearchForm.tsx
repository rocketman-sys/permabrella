"use client";

import { useState } from "react";
import { SEARCH_QUERY_LIMIT, sections, type Section } from "@/lib/search/filters";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { areas, type Area } from "@/lib/search/areas";

type TopicOption = { slug: string; name: string };

export function GlobalSearchForm({
  topics,
  initialQuery = "",
  initialSection = "all",
  initialRegion = "",
  initialTopic = "",
  compact = false,
  home = false,
}: {
  topics: TopicOption[];
  initialQuery?: string;
  initialSection?: Section;
  initialRegion?: Area | "";
  initialTopic?: string;
  compact?: boolean;
  home?: boolean;
}) {
  const [section, setSection] = useState(initialSection);
  const hasTopic = section === "discussions" || section === "all";
  return (
    <form
      action="/search"
      method="get"
      className={home ? "" : "rounded-lg border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 sm:p-5"}
      role="search"
      aria-label="Search across the switchboard"
    >
      <div
        className={
          home
            ? "grid grid-cols-[1fr_auto] gap-3 md:grid-cols-[2fr_1fr_auto]"
            : compact
              ? "grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
              : "grid gap-3 lg:grid-cols-[1.8fr_1fr_1fr_auto]"
        }
      >
        <div className={home ? "col-span-2 min-w-0 md:col-span-1" : "min-w-0"}>
          <label
            htmlFor="search-q"
            className={home ? "sr-only" : "mb-1 block text-sm font-medium text-[var(--pb-ink)]"}
          >
            What are you looking for?
          </label>
          <Input
            id="search-q"
            list="common-searches"
            type="search"
            maxLength={SEARCH_QUERY_LIMIT}
            name="q"
            defaultValue={initialQuery}
            placeholder="Try seed swap or a town"
            className="min-h-11 border-[var(--pb-line)] bg-white text-[var(--pb-ink)] placeholder:text-[var(--pb-muted)]"
          />
          <datalist id="common-searches">
            {[
              "Community garden",
              "Seed swap",
              "Mullumbimby garden",
              "Compost",
              "Working bee",
              "Regeneration grants",
              "Roots & Rivers",
              ...areas
                .filter((r) => !("towns" in r) && r.value !== "other" && r.value !== "regional")
                .map((r) => r.label),
            ].map((term) => (
              <option value={term} key={term} />
            ))}
          </datalist>
        </div>
        <div className="min-w-0">
          <label
            htmlFor="search-region"
            className={home ? "sr-only" : "mb-1 block text-sm font-medium text-[var(--pb-ink)]"}
          >
            Region
          </label>
          <Select
            id="search-region"
            name="region"
            defaultValue={initialRegion}
            className="md:min-h-11 border-[var(--pb-line)] text-[var(--pb-ink)]"
          >
            <option value="">All regions</option>
            {areas.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>
        {!home && (
          <div className="min-w-0">
            <label htmlFor="search-section" className="mb-1 block text-sm font-medium">
              Search in
            </label>
            <Select
              id="search-section"
              name="section"
              className="md:min-h-11"
              value={section}
              onChange={(event) => setSection(event.target.value as Section)}
            >
              {Object.entries(sections).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        )}
        {!home && hasTopic ? (
          <details open={Boolean(initialTopic)} className="col-span-full md:order-last">
            <summary className="cursor-pointer py-2 text-sm font-semibold text-[var(--pb-accent-2)] underline">
              Filter discussions by topic
            </summary>
            <div className="max-w-xs">
              <label
                htmlFor="search-topic"
                className={home ? "sr-only" : "mb-1 block text-sm font-medium text-[var(--pb-ink)]"}
              >
                Discussion topic
              </label>
              <Select
                id="search-topic"
                name="topic"
                defaultValue={initialTopic}
                className="md:min-h-11 border-[var(--pb-line)] text-[var(--pb-ink)]"
              >
                <option value="">All topics</option>
                {topics.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </div>
          </details>
        ) : null}
        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-[var(--pb-r-sm)] bg-[var(--pb-primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--pb-primary-dk)]"
          >
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
