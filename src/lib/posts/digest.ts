import { parseSydneyDateTime } from "./dates";

/** Date-only grants are stored with an exclusive expiry at the following midnight. */
export function dueThisWeek(
  post: { expiresAt: Date | null; metadata: Record<string, unknown> },
  from: Date,
  until: Date,
) {
  if (!post.expiresAt) return false;
  const raw = post.metadata.deadlineDate;
  const date = typeof raw === "string" ? parseSydneyDateTime(raw + "T00:00") : null;
  const instant = date ?? post.expiresAt;
  return instant >= from && instant < until;
}

const day = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  weekday: "short",
  day: "numeric",
  month: "short",
});
const time = new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney",
  hour: "numeric",
  minute: "2-digit",
});

export function digestEventDate(post: { eventDate: Date | null; metadata: Record<string, unknown> }) {
  if (!post.eventDate) return "Date to be confirmed";
  const localTime = post.metadata.eventTimeConfirmed === false ? "Check time" : time.format(post.eventDate);
  return `${day.format(post.eventDate)} · ${localTime}`;
}
