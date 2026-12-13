import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ShareListing } from "@/components/posts/ShareListing";
import { SITE_ORIGIN } from "@/lib/site";
import { auth } from "@/lib/auth";
import { pageMetadata } from "@/lib/metadata";
import { areas } from "@/lib/search/areas";
import { categories, intents, terms, newListingUrl, type Intent } from "@/lib/exchange/options";
import { exchangeFilters, exchangePage, pageSize, type ExchangeParams } from "@/lib/exchange/queries";
import { PostList } from "@/components/posts/PostList";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { ExchangeMark } from "@/components/posts/ExchangeMark";
import { SearchCount } from "@/components/Engagement";
import { MyExchanges } from "./MyExchanges";

export const metadata = pageMetadata({
  title: "Community Exchange | PermaBrella",
  description:
    "Share extra produce, ask for a hand or swap skills and seedlings with neighbours in the Northern Rivers.",
  path: "/offerings",
});

const link =
  "inline-flex min-h-11 items-center font-semibold text-sm text-[var(--pb-accent-2)] underline underline-offset-4";
const panel = "rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)]";
export default async function OfferingsPage({ searchParams }: { searchParams: Promise<ExchangeParams> }) {
  const params = await searchParams;
  const f = exchangeFilters(params);
  const page = Math.min(10000, Math.max(1, parseInt(params.page ?? "1", 10) || 1));
  const [session, { items, total }] = await Promise.all([auth(), exchangePage(f, page)]);
  const past = f.view === "past";
  const filtered = !!(f.category || f.terms || f.q || f.region);
  function url(changes: ExchangeParams) {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...changes }))
      if (typeof v === "string" && v && !(k === "view" && v === "current")) query.set(k, v);
    return `/offerings${query.size ? "?" + query : ""}#browse`;
  }
  if (!items.length && page > 1) redirect(url({ page: undefined }));
  return (
    <div className="mx-auto max-w-5xl px-4 py-5 md:py-10">
      <section aria-labelledby="exchange-heading">
        <div className="flex items-center gap-3">
          <Image
            src="/brand/icon-offerings.svg"
            alt=""
            width={44}
            height={44}
            unoptimized
            className="rounded-full border border-[var(--pb-line)] bg-[var(--pb-surface)] p-1"
          />
          <h1 id="exchange-heading" className="pb-display text-2xl min-[380px]:text-3xl sm:text-4xl">
            Community Exchange
          </h1>
        </div>
        <p className="mt-2 text-[var(--pb-ink-soft)]">
          Give a neighbour your spare seedlings, find a helping hand or swap what you grow.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
          {(Object.keys(intents) as Intent[]).map((k) => (
            <Link
              key={k}
              href={newListingUrl(k)}
              prefetch={false}
              aria-label={intents[k].title}
              className={`${panel} group flex flex-col items-center gap-2 px-1.5 py-3 text-center shadow-[var(--pb-shadow-card)] transition hover:border-[var(--pb-accent-2)] sm:items-start sm:p-5 sm:text-left`}
            >
              <ExchangeMark kind={k} />
              <span className="text-sm font-bold leading-tight text-[var(--pb-accent-2)] group-hover:underline sm:text-lg">
                {intents[k].title}
              </span>
              <span className="hidden text-sm text-[var(--pb-ink-soft)] sm:block">{intents[k].hint}</span>
            </Link>
          ))}
        </div>
        {!session?.user && (
          <p className="mt-3 text-sm text-[var(--pb-muted)]">
            Anyone can browse and respond. Sign in with a free account to post.
          </p>
        )}
        {session?.user?.id && <MyExchanges userId={session.user.id} />}
      </section>
      <section id="browse" className="mt-6 scroll-mt-24" aria-labelledby="browse-heading">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <h2 id="browse-heading" className="pb-display text-xl">
            {past ? "Past listings" : "On the board"}{" "}
            <span className="text-[var(--pb-primary)]">{total}</span>
          </h2>
          <Link href={url({ view: past ? "current" : "past" })} className={link}>
            {past ? "Current listings" : "Past listings"}
          </Link>
        </div>
        <nav className="mt-2 flex flex-wrap gap-1 min-[360px]:gap-1.5" aria-label="Browse Exchange">
          {([undefined, "offer", "request", "swap"] as const).map((k) => (
            <Link
              key={k ?? "all"}
              prefetch={false}
              aria-current={k === f.intent ? "page" : undefined}
              href={url({
                intent: k,
                category: k === "swap" && f.category === "free" ? undefined : f.category,
                terms: k === "swap" || f.terms === "swap" ? undefined : f.terms,
              })}
              className={`inline-flex min-h-11 grow items-center justify-center rounded-full border px-1.5 min-[360px]:px-2.5 text-sm font-semibold sm:grow-0 sm:px-5 ${f.intent === k ? "border-[var(--pb-accent-2)] bg-[var(--pb-accent-2)] text-white" : "border-[var(--pb-line)] bg-[var(--pb-surface)] hover:border-[var(--pb-accent-2)]"}`}
            >
              {k ? intents[k].tab : "All"}
            </Link>
          ))}
        </nav>
        <details key={JSON.stringify(f)} className={`${panel} mt-3 px-4`}>
          <summary className="min-h-11 [overflow-wrap:anywhere] cursor-pointer py-3 text-sm font-bold text-[var(--pb-accent-2)]">
            Search &amp; filter
            {filtered
              ? ` · ${[f.q, f.category && categories[f.category], f.terms && (f.terms === "borrow" ? "Loans" : terms[f.terms]), areas.find((a) => a.value === f.region)?.label].filter(Boolean).join(" · ")}`
              : ""}
          </summary>
          <form action="/offerings#browse" className="grid gap-3 pb-4 text-sm font-semibold sm:grid-cols-2">
            {f.intent && <input type="hidden" name="intent" value={f.intent} />}
            {past && <input type="hidden" name="view" value="past" />}
            <label className="min-w-0">
              Search listings
              <Input
                className="mt-1 min-h-11 text-base font-normal"
                type="search"
                maxLength={160}
                name="q"
                defaultValue={f.q}
                placeholder="Try mulch or seedlings"
              />
            </label>
            <label className="min-w-0">
              Region
              <Select name="region" defaultValue={f.region ?? ""} className="mt-1 font-normal">
                <option value="">All regions</option>
                {areas.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </Select>
            </label>
            <label className="min-w-0">
              Category
              <Select name="category" defaultValue={f.category ?? ""} className="mt-1 font-normal">
                <option value="">All categories</option>
                {Object.entries(categories)
                  .filter(([key]) => key !== "free" || f.intent !== "swap")
                  .map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
              </Select>
            </label>
            {f.intent !== "swap" && (
              <label className="min-w-0">
                Terms
                <Select name="terms" defaultValue={f.terms ?? ""} className="mt-1 font-normal">
                  <option value="">All terms</option>
                  {Object.entries(terms)
                    .filter(([k]) => !f.intent || k !== "swap")
                    .map(([k, label]) => (
                      <option key={k} value={k}>
                        {k === "borrow" ? "Borrow or lend" : label}
                      </option>
                    ))}
                </Select>
              </label>
            )}
            <button
              className="min-h-11 rounded-lg bg-[var(--pb-accent-2)] px-4 text-white sm:col-span-2"
              type="submit"
            >
              Apply filters
            </button>
          </form>
        </details>
        {filtered && (
          <Link className={link} href="/offerings#browse">
            Clear all filters
          </Link>
        )}
        {f.q && page === 1 && <SearchCount key={`count-${JSON.stringify(f)}`} empty={total === 0} />}
        <div className="mt-4">
          {items.length ? (
            <PostList items={items} basePath="/offerings" region={f.region} view={f.view} />
          ) : (
            <div className={`${panel} p-5`}>
              <h3 className="pb-display text-xl">
                {past
                  ? "No past listings here"
                  : filtered
                    ? "No matches this time"
                    : f.intent
                      ? `No ${intents[f.intent].tab.toLowerCase()} here yet`
                      : "What could you share?"}
              </h3>
              <p className="mt-2 text-sm">
                {filtered
                  ? "Try another area or fewer filters."
                  : past
                    ? "Completed and expired exchanges will appear here."
                    : f.intent === "request"
                      ? "Looking for mulch or a hand in the garden? Tell neighbours what would help."
                      : f.intent === "swap"
                        ? "Offer some of your harvest and tell neighbours what you’d like in return."
                        : "A handful of seeds or an hour of your time can make a difference nearby."}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-5">
                {!past && (
                  <Link href={newListingUrl(f.intent ?? "offer")} className={link}>
                    {intents[f.intent ?? "offer"].title}
                  </Link>
                )}
                <Link className={link} href="/offerings#browse">
                  View all current listings
                </Link>
              </div>
            </div>
          )}
        </div>
        {total > pageSize && (
          <nav aria-label="Listing pages" className="flex items-center justify-between py-4">
            {page > 1 ? (
              <Link className={link} href={url({ page: String(page - 1) })}>
                Previous
              </Link>
            ) : (
              <span />
            )}
            <span>
              Page {page} of {Math.ceil(total / pageSize)}
            </span>
            {page * pageSize < total ? (
              <Link className={link} href={url({ page: String(page + 1) })}>
                Next
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>
      <aside className="mt-6 border-t border-[var(--pb-line)] pt-5 text-sm text-[var(--pb-ink-soft)]">
        <h2 className="font-bold text-[var(--pb-ink)]">Making an exchange</h2>
        <p className="mt-1">
          Open a listing to contact the person directly. Agree on any costs, collection and returns together.
          Share your street address privately.
        </p>
        <Link href="/how-it-works#exchange" className={link}>
          How to post, renew or close a listing
        </Link>
        <div className="mt-5 rounded-lg bg-[#e6edd9] p-4">
          <h2 className="font-bold text-[var(--pb-ink)]">Invite your group to the Exchange</h2>
          <p className="mt-1">
            Share the board with your neighbours or local growing group. One real offer or request is enough
            to get things started.
          </p>
          <ShareListing
            title="Got something to give, swap or ask for? Join the PermaBrella Community Exchange."
            url={`${SITE_ORIGIN}/offerings`}
            label="Share the Exchange"
          />
        </div>
      </aside>
    </div>
  );
}
