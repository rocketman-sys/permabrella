import { parseSydneyDateTime } from "./dates";

export const eventPeriods = [
  { value: "today", label: "Today" },
  { value: "weekend", label: "This weekend" },
  { value: "week", label: "Next 7 days" },
  { value: "month", label: "This month" },
] as const;
export type EventPeriod = (typeof eventPeriods)[number]["value"];

// Calculate calendar days in NSW, then convert each midnight independently.
// The day on which daylight saving changes can be 23 or 25 hours long.
export function eventWindow(period: EventPeriod, now = new Date()) {
  const date = now.toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" });
  const day = new Date(`${date}T00:00:00Z`);
  const weekday = day.getUTCDay();
  const midnight = (offset: number) => {
    const shifted = new Date(day.getTime() + offset * 86400000);
    return parseSydneyDateTime(shifted.toISOString().slice(0, 10) + "T00:00")!;
  };
  const start = period === "weekend" && weekday ? 6 - weekday : 0;
  const ends = {
    today: 1,
    week: 7,
    weekend: weekday === 0 ? 1 : start + 2,
    month: (Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 1) - day.getTime()) / 86400000,
  };
  return { from: midnight(start), until: midnight(ends[period]) };
}

export function eventKind(post: {
  eventDate: Date | null;
  metadata: Record<string, unknown>;
  title?: string;
  description?: string;
}) {
  if (post.metadata.eventKind === "recording") return "recording";
  if (post.eventDate) return "dated";
  if (/\bnursery\b/i.test(post.title ?? "")) return "nursery";
  if (/\bevery (mon|tues|wednes|thurs|fri|satur|sun)day\b|\bweekly\b/i.test(post.description ?? ""))
    return "regular";
  return "undated";
}
