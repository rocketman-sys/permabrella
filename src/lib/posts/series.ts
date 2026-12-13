import { parseSydneyDateTime } from "./dates";

export const repeats = {
  once: "Doesn’t repeat",
  weekly: "Weekly",
  fortnightly: "Fortnightly",
  monthly: "Monthly on the same date",
} as const;
export type Repetition = keyof typeof repeats;
export const maxDates = 8;
export function seriesLabel(metadata: Record<string, unknown>) {
  const key = metadata.frequency;
  return typeof key === "string" &&
    key !== "once" &&
    Object.hasOwn(repeats, key) &&
    typeof metadata.seriesId === "string"
    ? repeats[key as Repetition]
    : null;
}

// Generate calendar dates first, then convert each NSW wall time independently.
export function eventSchedule(start: string, repeat: string, count: string) {
  if (!Object.hasOwn(repeats, repeat)) return { error: "Choose how often this event repeats." } as const;
  const frequency = repeat as Repetition;
  if (!start && frequency === "once") return { dates: [null], frequency } as const;
  const first = parseSydneyDateTime(start);
  if (!first) return { error: "Choose a valid Northern Rivers date and time for the first event." } as const;
  if (frequency === "once") return { dates: [first], frequency } as const;
  const total = Number(count);
  if (!Number.isInteger(total) || total < 2 || total > maxDates)
    return { error: `Choose between 2 and ${maxDates} dates including the first.` } as const;
  const origin = new Date(start.slice(0, 10) + "T00:00Z");
  const dates = [first];
  for (let i = 1; i < total; i++) {
    const day = new Date(origin);
    if (frequency === "monthly") {
      day.setUTCMonth(origin.getUTCMonth() + i);
      if (day.getUTCDate() !== origin.getUTCDate())
        return {
          error:
            "That date doesn’t exist in every month. Choose a different start or list the dates separately.",
        } as const;
    } else day.setUTCDate(origin.getUTCDate() + i * (frequency === "weekly" ? 7 : 14));
    const next = parseSydneyDateTime(day.toISOString().slice(0, 10) + start.slice(10));
    if (!next)
      return {
        error: "One of these times doesn’t exist in NSW. Check the time around the daylight saving change.",
      } as const;
    dates.push(next);
  }
  return { dates, frequency } as const;
}
