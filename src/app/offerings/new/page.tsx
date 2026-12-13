import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { authPageHref } from "@/lib/auth/return-path";
import { intents, option, newListingUrl } from "@/lib/exchange/options";
import { OfferingForm } from "./OfferingForm";

export default async function NewOfferingPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string }>;
}) {
  const [session, params] = await Promise.all([auth(), searchParams]);
  const intent = option(intents, params.intent);
  if (!session?.user?.id) redirect(authPageHref("login", intent ? newListingUrl(intent) : "/offerings/new"));
  return (
    <div className="mx-auto max-w-2xl px-4 py-5 sm:py-10">
      <Link
        className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--pb-accent-2)] underline"
        href="/offerings"
      >
        ← Community Exchange
      </Link>
      <h1 className="pb-display mb-4 text-3xl">Post to the Exchange</h1>
      <OfferingForm initial={intent ?? "offer"} />
    </div>
  );
}
