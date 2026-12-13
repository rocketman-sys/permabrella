export const metrics = {
  search_hit: "Searches with results",
  search_empty: "Searches with no results",
  contact: "Phone and email clicks",
  website: "Website and booking clicks",
  calendar: "Calendar link clicks",
} as const;

export type Metric = keyof typeof metrics;
export function isMetric(value: string | null): value is Metric {
  return value !== null && Object.hasOwn(metrics, value);
}
