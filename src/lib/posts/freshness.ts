import { exchangeInfo } from "@/lib/exchange/options";
import type { posts } from "@/lib/db/schema";
import { formatEventWhen, formatPosted } from "./format";
import { seriesLabel } from "./series";
import { eventKind } from "./event-dates";
import { sydneyDayStart } from "./dates";

export type FreshnessPost = Pick<typeof posts.$inferSelect,
  "type" | "status" | "eventDate" | "expiresAt" | "createdAt" | "updatedAt" | "metadata"> & { title?: string; description?: string };

export function isPastListing(post: FreshnessPost, now = new Date()): boolean {
  return post.status === "expired" ||
    Boolean(post.expiresAt && post.expiresAt <= now) ||
    Boolean(post.type === "event" && post.eventDate && post.eventDate < sydneyDayStart(now)) ||
    (post.type === "grant" && post.metadata.statusLabel === "Closed - track next round");
}

export function listingFreshness(post: FreshnessPost, now = new Date()) {
  const past = isPastListing(post, now);
  const old = now.getTime() - post.updatedAt.getTime() > 90 * 24 * 60 * 60 * 1000;
  const exchange = exchangeInfo(post);
  if (exchange) {
    const closed = post.metadata.exchangeClosed === true;
    const date = post.metadata.confirmedAt;
    const confirmed = typeof date === "string" && Number.isFinite(Date.parse(date))
      ? `Confirmed by the poster ${formatPosted(new Date(date))}. ` : "";
    const expiry = post.expiresAt
      ? `Listed until ${formatEventWhen(post.expiresAt)} · NSW time` : "Contact the poster to confirm availability.";
    return {
      label: past ? `${closed ? "Completed" : "Expired"} · ${exchange.summary}` : exchange.summary,
      note: past ? "This listing is no longer active." : confirmed + expiry,
      tone: past ? "muted" as const : old ? "amber" as const : "green" as const,
    };
  }
  if (past) return { label: post.type === "event" ? "Past event" : post.type === "grant" ? "Closed round" : "Expired listing", note: "Kept for reference. Check with the organiser for any new opportunity.", tone: "muted" as const };
  if (typeof post.metadata.advertisedStartDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(post.metadata.advertisedStartDate) && post.metadata.advertisedStartDate < now.toLocaleDateString("en-CA", {timeZone:"Australia/Sydney"})) return { label: "Advertised start date passed", note: "This is a dated advertisement. Ask the advertiser whether any positions remain available.", tone: "amber" as const };
  if (typeof post.metadata.seasonEnd === "string" && post.metadata.seasonEnd < now.toLocaleDateString("en-CA", {timeZone:"Australia/Sydney"})) return { label: "Past CSA season", note: "The recorded season has ended. Check the grower for future enrolment.", tone: "muted" as const };
  if (post.type === "event" && !post.eventDate) {
    switch(eventKind(post)) {
      case "recording": return { label: "Recording", note: "Watch online anytime.", tone: "muted" as const };
      case "nursery": return { label: "Nursery", note: "Check current opening hours before visiting.", tone: "amber" as const };
      case "regular": return { label: "Regular gathering", note: "Check the next date with the organiser.", tone: "amber" as const };
    }
  }
  if (typeof post.metadata.listingLabel === "string" && post.metadata.listingLabel.trim()) {
    const date = post.type === "event" && post.eventDate;
    const note = date ? post.metadata.eventTimeConfirmed === false
      ? `${formatPosted(date)} · Confirm the time with the organiser.`
      : `${formatEventWhen(date)} · NSW time` : "";
    return { label: post.metadata.listingLabel, note, tone: "muted" as const };
  }
  if (post.type === "event") return post.eventDate
    ? post.metadata.eventTimeConfirmed === false
      ? { label: "Time to be verified", note: `${formatPosted(post.eventDate)} · Confirm the time with the organiser.`, tone: "amber" as const }
      : { label: seriesLabel(post.metadata) ?? "Scheduled event", note: `${formatEventWhen(post.eventDate)!} · NSW time`, tone: "green" as const }
    : { label: "Date to be arranged", note: "Contact the organiser to confirm the date and whether help is still needed.", tone: "amber" as const };
  if (post.type === "grant") {
    if (post.metadata.statusLabel === "Ongoing resource") return { label: "Funding directory", note: "Browse the provider’s website for individual funding rounds.", tone: "green" as const };
    if (post.metadata.statusLabel === "Upcoming - check opening") return { label: "Upcoming round", note: "Applications are not confirmed open. Check the provider’s latest round dates and eligibility before applying.", tone: "amber" as const };
    // Date-only deadlines expire at the next NSW midnight without inventing a public cutoff time.
    const deadlineDate = post.metadata.deadlineDate;
    if (post.expiresAt && typeof deadlineDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(deadlineDate)) {
      const closingTime = post.metadata.deadlineTime === "end_of_day"
        ? " at midnight (end of day), NSW time. Confirm eligibility with the provider."
        : ". Confirm the closing time and eligibility with the provider.";
      return { label: "Deadline listed", note: `Applications close ${formatPosted(new Date(`${deadlineDate}T00:00:00Z`))}${closingTime}`, tone: "green" as const };
    }
    if (post.expiresAt) return { label: "Deadline listed", note: `Applications close ${formatEventWhen(post.expiresAt)}. Confirm eligibility and availability with the provider.`, tone: "green" as const };
    if (post.metadata.statusLabel === "Rolling applications") return { label: "Rolling applications", note: "No fixed closing date is published. Confirm remaining funding and eligibility with the provider.", tone: "amber" as const };
    return { label: "Check current round", note: "No current deadline is recorded. Check the provider’s website before preparing an application.", tone: "amber" as const };
  }
  if (["land_available", "land_wanted"].includes(post.type)) {
    return { label: old ? "Confirm availability" : "Community listing", note: post.expiresAt ? `Listed until ${formatEventWhen(post.expiresAt)}.` : "Contact the person who posted this to confirm availability.", tone: old ? "amber" as const : "green" as const };
  }
  return { label: post.type === "news" ? "Community news" : "Community group", note: old ? `Details last updated ${formatPosted(post.updatedAt)}. Check directly for current activities.` : "", tone: "muted" as const };
}
