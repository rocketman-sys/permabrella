import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PageHeroBar } from "@/components/layout/PageHeroBar";

const options: { href: string; label: string; note: string }[] = [
  { href: "/events/new", label: "Event or workshop", note: "Create a listing" },
  {
    href: "/directory/new",
    label: "Community group",
    note: "Create a listing",
  },
  { href: "/news/new", label: "News or update", note: "Create a listing" },
  { href: "/grants/new", label: "Grant or funding round", note: "Create a listing" },
  {
    href: "/offerings/new",
    label: "Community Exchange",
    note: "Offer something, make a request or arrange a swap",
  },
  { href: "/land-connect/new", label: "Land listing", note: "Create a listing" },
  { href: "/community/new", label: "Q&A thread", note: "Start a discussion" },
];

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <PageHeroBar
        title="Post to the switchboard"
        subtitle="Choose what to share. Sign in or create a free account to start writing. Published listings and any contact details you include are public."
      />
      <ul className="mt-8 space-y-3">
        {options.map((o) => (
          <li key={o.href}>
            <Link href={o.href} className="block">
              <Card className="transition hover:border-[var(--perm-secondary)]/50 hover:shadow-md">
                <span className="font-medium text-[var(--perm-primary)]">{o.label}</span>
                <span className="mt-1 block text-sm text-[var(--perm-muted)]">{o.note}</span>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
