import { listingFreshness, type FreshnessPost } from "@/lib/posts/freshness";
import { verificationDetails } from "@/lib/posts/verification";
import { formatPosted } from "@/lib/posts/format";

export function FreshnessNotice({
  post,
  detail = false,
  compact = false,
}: {
  post: FreshnessPost;
  detail?: boolean;
  compact?: boolean;
}) {
  const status = listingFreshness(post);
  const verification = verificationDetails(post.metadata);
  const verified =
    typeof post.metadata.lastVerifiedAt === "string" ? new Date(post.metadata.lastVerifiedAt) : null;
  const edited = post.metadata.communityEdited === true;
  const uncertain = Boolean(verification.note || edited);
  const historical =
    /historical|activity unconfirmed/i.test(status.label) || /^historical /i.test(post.description ?? "");
  const generic = ["Community group", "Community listing", "Scheduled event"].includes(status.label);
  const flag = historical ? "Historical · check activity" : uncertain ? "Check details" : status.label;
  const date = verification.checked ? new Date(verification.checked + "T00:00:00Z") : verified;
  const checkDate = date && Number.isFinite(date.getTime()) ? formatPosted(date) : null;
  const colors = historical
    ? "bg-[var(--pb-bg)] text-[var(--pb-ink-soft)]"
    : uncertain || status.tone === "amber"
      ? "bg-[#fff0cf] text-[#72510c]"
      : status.tone === "green"
        ? "bg-[#e9efdf] text-[#344e24]"
        : "bg-[var(--pb-bg)] text-[var(--pb-ink-soft)]";
  const label = generic || historical ? flag : status.label;
  const showNote =
    detail ||
    (status.note &&
      (post.type === "event" || Boolean(post.expiresAt) || status.label === "Advertised start date passed"));
  return (
    <div
      className={
        detail
          ? "mt-5 rounded-lg border border-[var(--pb-line)] bg-[var(--pb-bg)] p-4"
          : compact
            ? "mt-1"
            : "mt-2"
      }
    >
      <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${colors}`}>{label}</span>
      {uncertain &&
        !generic &&
        !historical &&
        !/confirm|check|closed|unverified|expired|past|passed/i.test(label) && (
          <span className="ml-2 text-xs font-semibold text-[#72510c]">Check details</span>
        )}
      {showNote && status.note ? (
        <p className="mt-1 text-sm leading-relaxed text-[var(--pb-ink-soft)]">{status.note}</p>
      ) : null}
      {detail && edited && (
        <p className="mt-2 text-sm font-semibold text-[#72510c]">
          Community updated · confirm arrangements with the provider.
        </p>
      )}
      {detail && (uncertain || checkDate) && (
        <details className="mt-1 text-sm" open={edited || historical}>
          <summary className="cursor-pointer py-3 font-semibold text-[var(--pb-accent-2)] underline underline-offset-4">
            Source and verification details
          </summary>
          {edited && typeof post.metadata.communityNote === "string" && (
            <p className="mb-2">{post.metadata.communityNote}</p>
          )}
          {verification.note && <p>{verification.note}</p>}
          {checkDate && (
            <p className="mt-2 text-xs text-[var(--pb-muted)]">
              {edited ? "Original sources checked" : "Sources checked"} {checkDate}
            </p>
          )}
        </details>
      )}
    </div>
  );
}
