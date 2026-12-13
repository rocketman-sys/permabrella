import type { ReactNode } from "react";
import { SectionIcon, SectionScene, type Subject } from "@/components/brand/SectionArt";

export function PageHeroBar({
  title,
  subject,
  subtitle,
  actions,
  headingId,
}: {
  title: string;
  subject: Subject;
  subtitle: ReactNode;
  actions?: ReactNode;
  headingId?: string;
}) {
  // On small screens, let the illustration share the last row with a single action.
  // Leave long explanatory text and the two "How it works" actions at full width.
  const exchange = subject === "offerings";
  const besideAction = actions && subject !== "grow";
  const compactArt = exchange
    ? "w-[37%] shrink-0 min-[380px]:w-[44%]"
    : besideAction
      ? "min-w-0 flex-1"
      : "hidden";

  return (
    <header className="relative mb-6 overflow-hidden rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 shadow-[var(--pb-shadow-card)] sm:px-6 sm:py-5">
      <div className="md:w-[64%]">
        <div className="flex items-center gap-3">
          <SectionIcon subject={subject} />
          <h1 id={headingId} className="pb-display min-w-0 text-2xl leading-tight text-[var(--pb-ink)] sm:text-3xl">
            {title}
          </h1>
        </div>
        {actions && <p className="mt-2 text-[var(--pb-ink-soft)]">{subtitle}</p>}
      </div>
      <div className="flex items-end justify-between gap-2">
        {!actions && <p className="mt-2 text-pretty text-[var(--pb-ink-soft)] md:w-[64%]">{subtitle}</p>}
        {actions && <div className="mt-4 flex flex-wrap gap-2 md:max-w-[64%]">{actions}</div>}
        <SectionScene
          subject={subject}
          className={`${compactArt} -mr-4 -mb-4 max-w-44 sm:-mr-6 sm:-mb-5 md:absolute md:right-0 md:bottom-0 md:m-0 md:block md:max-h-[96%] md:w-[37%] md:max-w-none`}
        />
      </div>
    </header>
  );
}
