import { parseRegionParam } from "@/lib/regions";
import { parseSydneyDateTime } from "@/lib/posts/dates";
import { safePublicUrl } from "@/lib/listing-edits/policy";
import { categories, intents, option, terms } from "./options";

export const month = 30 * 86400000;

export function parseExchange(form: FormData, now = new Date()) {
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const intent = option(intents, field("intent"));
  const category = option(categories, field("category"));
  const mode = option(terms, field("terms"));
  const title = field("title"),
    description = field("description"),
    wanted = field("inReturn");
  const contactPhone = field("contactPhone"),
    contactEmail = field("contactEmail");
  const contactMethod = field("contactMethod"),
    externalUrl = field("externalUrl"),
    imageUrl = field("imageUrl");
  const locationDetail = field("locationDetail"),
    region = parseRegionParam(field("region"));
  const fail = (error: string) => ({ ok: false as const, error });
  if (!intent || !category || !mode || (intent === "swap") !== (mode === "swap"))
    return fail("Choose an offer, a request or a swap, its category and the terms.");
  if (category === "free" && mode !== "gift")
    return fail("Choose Gift for Free to a good home, or change category.");
  if (intent === "swap" && (!wanted || wanted.length > 180))
    return fail("Tell people what you’d like in return in up to 180 characters.");
  if (!title || !description || title.length > 150 || description.length > 3000)
    return fail("Add a title of up to 150 characters and a description of up to 3,000.");
  if (!region || (region === "other" && !locationDetail))
    return fail("Choose a nearby town or enter your locality under Other.");
  if (locationDetail.length > 160 || contactMethod.length > 300)
    return fail("Shorten the location or contact notes.");
  if (!contactPhone && !contactEmail && !externalUrl && !contactMethod)
    return fail("Add at least one way for someone to reach you.");
  if (contactEmail && (contactEmail.length > 254 || !/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(contactEmail)))
    return fail("Check the email address.");
  if (
    contactPhone &&
    (!/^\+?[\d ().-]{6,28}$/.test(contactPhone) || contactPhone.replace(/\D/g, "").length < 6)
  )
    return fail("Check the phone number.");
  if (imageUrl && !/^https:\/\//i.test(imageUrl)) return fail("Use an https link for a preview image.");
  if ([externalUrl, imageUrl].some((url) => url && (url.length > 2048 || !safePublicUrl(url))))
    return fail("Links must be valid public http or https addresses.");
  const raw = field("expiresAt");
  const expiresAt = raw ? parseSydneyDateTime(raw) : new Date(+now + month);
  if (!expiresAt || expiresAt <= now)
    return fail("Choose a future expiry in NSW time, or leave it blank for 30 days.");
  if (field("publicContact") !== "yes")
    return fail("Confirm you’re happy to publish the details you entered.");
  const type = intent === "request" ? ("wanted" as const) : ("offering" as const);
  const metadata = {
    exchangeCategory: category,
    exchangeTerms: mode,
    ...(intent === "swap" ? { exchangeReturn: wanted } : {}),
  };
  return {
    ok: true as const,
    listing: {
      type,
      title,
      description,
      region,
      locationDetail,
      contactPhone,
      contactEmail,
      contactMethod,
      externalUrl,
      imageUrl,
      expiresAt,
      metadata,
      tags: ["exchange", type, intent, category, mode],
    },
  };
}
