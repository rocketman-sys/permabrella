export const intents = {
  offer: {
    title: "I have something",
    label: "Offer",
    tab: "Offers",
    hint: "Share produce, materials or a skill",
    example: "Spare tomato seedlings",
    details: "What can you offer? Include quantity, condition and when it’s available.",
  },
  request: {
    title: "I’m looking for something",
    label: "Request",
    tab: "Requests",
    hint: "Ask for supplies or a hand",
    example: "Looking for a load of mulch",
    details: "What do you need, how much and by when? Can you collect it?",
  },
  swap: {
    title: "I’d like to swap",
    label: "Swap",
    tab: "Swaps",
    hint: "Trade one good thing for another",
    example: "Lemons for fresh herbs",
    details: "What are you offering? Include how much you have and when you can meet.",
  },
} as const;
export const categories = {
  produce: "Surplus produce",
  seeds: "Seeds & seedlings",
  plants: "Plants & cuttings",
  tools: "Tools & equipment",
  materials: "Building materials",
  skills: "Skills & knowledge",
  help: "Labour & working bees",
  transport: "Transport & deliveries",
  free: "Free to a good home",
  other: "Other",
} as const;
export const terms = {
  gift: "Gift",
  swap: "Swap",
  borrow: "Borrow",
  paid: "Paid",
  arrangement: "By arrangement",
} as const;
export type Intent = keyof typeof intents;
export type Category = keyof typeof categories;
export type Terms = keyof typeof terms;
export function option<T extends object>(options: T, value: unknown): keyof T | undefined {
  return typeof value === "string" && Object.hasOwn(options, value) ? (value as keyof T) : undefined;
}
export function newListingUrl(intent: Intent) {
  return `/offerings/new?intent=${intent}`;
}
export function exchangeInfo(post: { type: string; metadata: Record<string, unknown> }) {
  if (post.type !== "offering" && post.type !== "wanted") return null;
  const mode = option(terms, post.metadata.exchangeTerms);
  const category = option(categories, post.metadata.exchangeCategory);
  const intent: Intent = post.type === "wanted" ? "request" : mode === "swap" ? "swap" : "offer";
  const label =
    mode === "borrow" && intent === "offer" ? "Loan" : mode && mode !== "swap" ? terms[mode] : null;
  const wanted =
    typeof post.metadata.exchangeReturn === "string" && intent === "swap"
      ? post.metadata.exchangeReturn
      : null;
  return {
    intent,
    category,
    mode,
    wanted,
    summary: [intents[intent].label, label, category && categories[category]].filter(Boolean).join(" · "),
  };
}
