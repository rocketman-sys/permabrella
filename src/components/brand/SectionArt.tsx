import Image from "next/image";

const scenes = {
  groups: "groups",
  events: "market",
  offerings: "exchange",
  land: "land",
  grants: "grants",
  qa: "talk",
  search: "search",
  grow: "grow",
  notice: "notice",
  mail: "mail",
  tools: "tools",
} as const;

export type Subject = keyof typeof scenes;

export function SectionIcon({ subject, size = 44 }: { subject: Subject; size?: number }) {
  return (
    <Image
      src={`/brand/icon-${subject}.svg`}
      alt=""
      width={size}
      height={size}
      unoptimized
      className="shrink-0"
    />
  );
}

/** Each scene shares a river valley and foreground, drawn on the same 400 × 180 grid. */
export function SectionScene({ subject, className }: { subject: Subject; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none aspect-[20/9] bg-contain bg-right-bottom bg-no-repeat print:hidden ${className}`}
      style={{
        backgroundImage: `url("/brand/scenes/hedge.svg"), url("/brand/scenes/${scenes[subject]}.svg"), url("/brand/scenes/valley.svg")`,
      }}
    />
  );
}
