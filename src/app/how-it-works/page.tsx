import type { Metadata } from "next";
import Link from "next/link";
import { PageHeroBar } from "@/components/layout/PageHeroBar";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Find local events and community groups, exchange produce and share knowledge across the Northern Rivers.",
};

const linkCta =
  "inline-flex min-h-11 items-center justify-center rounded-[var(--pb-r-sm)] bg-[var(--pb-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--pb-primary-dk)]";

const linkGhost =
  "inline-flex min-h-11 items-center justify-center rounded-[var(--pb-r-sm)] border border-[var(--pb-line)] bg-transparent px-5 py-2.5 text-sm font-semibold text-[var(--pb-ink)] transition hover:bg-[var(--pb-bg)]";

const prose =
  "space-y-4 text-base leading-relaxed text-[var(--pb-ink-soft)] md:text-[17px]";

const h2 =
  "mt-12 text-xl font-bold tracking-tight text-[var(--pb-ink)] md:text-lg";

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-5 md:py-10">
      <PageHeroBar
        subject="grow"
        title="How it works"
        subtitle="Browse freely. Find a local group, join a workshop or sign in to offer spare seedlings and ask for help."
        actions={
          <>
            <Link href="/submit" className={linkCta}>
              Post to the switchboard
            </Link>
            <Link href="/" className={linkGhost}>
              Back to home
            </Link>
          </>
        }
      />

      <div className={prose}>
        <p>Try a search for <Link className="font-semibold underline" href="/search?q=seed+swap">seed swap</Link> or <Link className="font-semibold underline" href="/search?q=community+garden">community garden</Link>. Open a listing for contact details, dates and booking links.</p>
        <p>Equipment bookings and formal membership are coming soon. <Link href="/about" className="font-semibold underline">Meet the partners</Link> or <Link href="/join" className="font-semibold underline">register your interest</Link>.</p>
        <h2 className={h2}>What you can do here</h2>
        <p>
          You can browse every section without an account.
        </p>
      </div>

      <ul className="mt-4 space-y-3 text-base text-[var(--pb-ink-soft)] md:text-[17px]">
        <li>
          <Link
            href="/events"
            className="font-semibold text-[var(--pb-primary)] hover:underline"
          >
            Events &amp; workshops
          </Link>
          {" — "}skill shares, working bees, and gatherings you can join or
          list.
        </li>
        <li>
          <Link
            href="/offerings"
            className="font-semibold text-[var(--pb-primary)] hover:underline"
          >
            Community Exchange
          </Link>
          {" — "}give away seedlings, ask for a hand or swap produce with a neighbour.
        </li>
        <li>
          <Link
            href="/land-connect"
            className="font-semibold text-[var(--pb-primary)] hover:underline"
          >
            Land connect
          </Link>
          {" — "}landholders and growers finding fit with clarity and care.
        </li>
        <li>
          <Link
            href="/directory"
            className="font-semibold text-[var(--pb-primary)] hover:underline"
          >
            Community groups
          </Link>
          {" — "}organisations already on the ground, so newcomers can plug in.
        </li>
        <li>
          <Link
            href="/grants"
            className="font-semibold text-[var(--pb-primary)] hover:underline"
          >
            Community grants
          </Link>
          {" — "}funding and programs that support local resilience.
        </li>
        <li>
          <Link
            href="/community"
            className="font-semibold text-[var(--pb-primary)] hover:underline"
          >
            Community Q&amp;A
          </Link>
          {" — "}ask a question or share something that has worked for you.
        </li>
      </ul>

      <div className={`${prose} mt-8`}>
        <h2 id="exchange" className={`${h2} scroll-mt-28`}>Using the Community Exchange</h2>
        <p>
          Anyone can respond. Open an offer, request or swap and use the contact details the poster has
          shared. Agree on collection, returns and any costs before you travel.
        </p>
        <p>
          To post, choose what you’d like to do on the{" "}
          <Link href="/offerings" className="font-semibold underline">Community Exchange</Link>{" "}
          and sign in. For a swap, say what you have and what you’d like in return. Use the contact
          fields for public replies and keep your street address private.
        </p>
        <p>
          New listings stay up for 30 days unless you choose another expiry. Sign in and open
          <strong> My listings</strong> on the Exchange. Choose your post, then <strong>Confirm &amp; renew</strong>{" "}
          if it’s still available or <strong>Mark complete</strong> when you’re done.
        </p>
        <p>
          Completed and expired posts move to Past listings. The contact fields are hidden there,
          but the description stays public. You can relist your own post for 30 days.
        </p>
        <h2 id="community-editing" className={h2}>Keep listings fresh together</h2>
        <p>Anyone signed in can edit public details for Groups, Grants and Land Connect listings, including food resources in Groups. Open a listing and choose “Edit this listing”. Add reliable public sources, explain what you changed and flag anything uncertain. Your changes appear immediately with your public display name and the time. Before-and-after versions remain in public edit history, and administrators can restore earlier content. Community edits are flagged for checking. Confirm availability, funding or eligibility with the organiser. Please share only contact details intended for public use.</p>
        <h2 className={h2}>Trust and clarity</h2>
        <p>
          Look for source notes and check arrangements directly before travelling or booking. We count daily searches, searches without results, clicks on listing contacts, external links and calendar links. These counts contain no search text, contact details or visitor identifiers.
        </p>
      </div>

      <Card className="mt-10 border-[var(--pb-line)] bg-[color-mix(in_srgb,var(--pb-bg-alt)_40%,var(--pb-surface))]">
        <p className="text-base font-medium text-[var(--pb-ink)] md:text-[17px]">
          Have something to share?
        </p>
        <p className="mt-2 text-base text-[var(--pb-ink-soft)] md:text-[17px]">
          Sign in to create a listing. Only include details you’re happy to make public.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/submit" className={linkCta}>
            Choose a listing type
          </Link>
          <Link href="/search" className={linkGhost}>
            Search the hub
          </Link>
        </div>
      </Card>
    </div>
  );
}
