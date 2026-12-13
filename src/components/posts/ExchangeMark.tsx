import type { Intent } from "@/lib/exchange/options";

export function ExchangeMark({ kind }: { kind: Intent }) {
  const colors = { offer: "bg-[#e4edd5]", request: "bg-[#fae9c6]", swap: "bg-[#f9ded0]" };
  return (
    <span className={`grid size-12 shrink-0 place-items-center rounded-full ${colors[kind]}`}>
      <svg
        aria-hidden="true"
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        stroke="#443927"
        strokeWidth="1.65"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {kind === "offer" ? (
          <>
            <path fill="#799956" d="M20 18Q8 19 7 8Q20 6 20 18Z" />
            <path fill="#9eb977" d="M20 14Q20 4 33 4Q33 15 20 14Z" />
            <path d="M20 24V14l6-5m-6 9-6-5" />
            <path fill="#e1a16f" d="M10 23h20l-3 12H13Z" />
            <rect x="8" y="20" width="24" height="5" rx="1" fill="#f6cfa1" />
          </>
        ) : kind === "request" ? (
          <>
            <circle cx="17" cy="17" r="12" fill="#fff8e5" />
            <path fill="#87a767" d="M12 22Q8 12 23 11Q24 24 12 22Z" />
            <path d="m10 24 9-9m7 11 3 3" />
            <path d="m28 28 7 7" strokeWidth="5" />
            <path d="m28 28 7 7" strokeWidth="2" stroke="#d59241" />
          </>
        ) : (
          <>
            <path
              d="M7 18a13 13 0 0 1 23-7m-1-6 2 7-7 1M33 22A13 13 0 0 1 10 29m1 6-2-7 7-1"
              strokeWidth="2.2"
            />
            <path fill="#8fae62" d="M16 24Q11 14 25 14Q26 26 16 24Z" />
            <path d="m14 26 7-7" />
          </>
        )}
      </svg>
    </span>
  );
}
