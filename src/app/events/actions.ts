"use server";

import { eventSchedule } from "@/lib/posts/series";
import { safePublicUrl } from "@/lib/listing-edits/policy";
import { auth } from "@/lib/auth";
import { parseRegionParam } from "@/lib/regions";
import { createEventDates } from "@/lib/posts/service";
import { revalidatePath } from "next/cache";
import { invalidatePublicBrowse } from "@/lib/posts/public-cache";
import { redirect } from "next/navigation";

export type FormState = { error?: string } | null;

export async function createEventAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const eventDateRaw = String(formData.get("eventDate") ?? "").trim();
  const regionRaw = String(formData.get("region") ?? "").trim();
  const locationDetail = String(formData.get("locationDetail") ?? "").trim();
  const contactPhone = String(formData.get("contactPhone") ?? "").trim();
  const contactEmail = String(formData.get("contactEmail") ?? "").trim();
  const contactMethod = String(formData.get("contactMethod") ?? "").trim();
  const externalUrl = String(formData.get("externalUrl") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (!title || !description) {
    return { error: "Title and description are required." };
  }

  const schedule = eventSchedule(
    eventDateRaw,
    String(formData.get("repeat") ?? "once"),
    String(formData.get("count") ?? ""),
  );
  if (schedule.error) return { error: schedule.error };
  if (!schedule.dates) return { error: "Check the event dates." };
  if (schedule.dates.length > 1) {
    if (schedule.dates[0]! <= new Date()) return { error: "Start with a future date for a repeating event." };
    if (formData.get("confirmDates") !== "yes")
      return { error: "Check and confirm all the dates before publishing." };
  }
  if ([externalUrl, imageUrl].some((url) => url && !safePublicUrl(url)))
    return { error: "Use a valid public http or https link." };
  if (title.length > 300) return { error: "Keep the title under 300 characters." };

  const region = regionRaw ? parseRegionParam(regionRaw) : undefined;
  if (regionRaw && !region) {
    return { error: "Please choose a valid region or leave it blank." };
  }

  let id: string;
  try {
    id = await createEventDates(
      {
        authorId: session.user.id,
        title,
        description,
        region: region ?? null,
        locationDetail: locationDetail || null,
        contactPhone: contactPhone || null,
        contactEmail: contactEmail || null,
        contactMethod: contactMethod || null,
        externalUrl: externalUrl || null,
        imageUrl: imageUrl || null,
      },
      schedule.dates,
      schedule.frequency,
    );
  } catch {
    return { error: "We couldn’t publish those dates. Check your connection and try again." };
  }

  invalidatePublicBrowse();
  revalidatePath("/events");
  revalidatePath("/digest");
  revalidatePath("/");
  redirect(`/events/${id}`);
}
