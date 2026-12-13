import { REGIONS, type Region } from "@/lib/regions";

// Search filters only. Posting forms and stored enum values remain compatible.
export const districts = [
  {
    value: "byron_shire",
    label: "Byron Shire",
    towns: ["byron_bay", "mullumbimby", "bangalow", "federal"],
    places:
      "byron shire|coorabell|brunswick heads|ocean shores|new brighton|south golden beach|wilsons creek|byron bay|mullumbimby|bangalow|federal hall",
  },
  {
    value: "tweed",
    label: "Tweed Shire",
    towns: ["tweed", "murwillumbah", "uki"],
    places: "tweed|burringbar|chinderah|pottsville|murwillumbah|uki|kingscliff|cabarita beach",
  },
  {
    value: "lismore",
    label: "Lismore & villages",
    towns: ["lismore", "dunoon", "clunes", "the_channon", "nimbin"],
    places: "lismore|nimbin|dunoon|clunes|the channon|blue knob|goonellabah",
  },
  {
    value: "ballina",
    label: "Ballina Shire",
    towns: ["ballina"],
    places: "ballina|newrybar|lennox head|alstonville|wollongbar",
  },
  { value: "kyogle", label: "Kyogle & villages", towns: ["kyogle"], places: "kyogle|woodenbong|bonalbo" },
  {
    value: "richmond_valley",
    label: "Richmond Valley",
    towns: ["casino"],
    places: "richmond valley|casino|evans head|yorklea|coraki",
  },
  {
    value: "clarence_valley",
    label: "Clarence Valley",
    towns: [],
    places: "clarence valley|grafton|yamba|maclean|wooloweyah|pillar valley",
  },
] as const satisfies readonly { value: string; label: string; towns: readonly Region[]; places: string }[];

export const areas = [
  ...districts,
  ...REGIONS.filter((r) => !districts.some((d) => d.value === r.value) && r.value !== "other"),
  { value: "regional", label: "Region-wide" },
  { value: "online", label: "Online" },
  { value: "other", label: "Other" },
] as const;
export type Area = (typeof areas)[number]["value"];
export function parseArea(value: unknown) {
  return areas.find((a) => a.value === value)?.value;
}
export function townsIn(area: Area): readonly Region[] {
  return (
    districts.find((d) => d.value === area)?.towns ??
    REGIONS.filter((r) => r.value === area).map((r) => r.value)
  );
}
export const onlinePattern = "online|livestream|zoom|webinar";
export const regionalPattern = "northern rivers|region-wide|regional body";

export function placeLabel(post: {
  region: string | null;
  locationDetail: string | null;
  metadata: Record<string, unknown>;
}) {
  const place = post.locationDetail ?? "";
  if (new RegExp(`\\b(${onlinePattern})\\b`, "i").test(place)) return "Online";
  if (
    Array.isArray(post.metadata.eligibleRegions) &&
    post.metadata.eligibleRegions.length >= REGIONS.length - 1
  )
    return "Region-wide";
  if (post.region && post.region !== "other") return REGIONS.find((r) => r.value === post.region)?.label;
  if (new RegExp(`\\b(${regionalPattern})\\b`, "i").test(place)) return "Region-wide";
  return districts.find((d) => new RegExp(`\\b(${d.places})\\b`, "i").test(place))?.label;
}
