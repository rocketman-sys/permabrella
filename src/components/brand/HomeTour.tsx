"use client";

import Image from "next/image";
import { useRef } from "react";

const movie = "/tour/permabrella.mp4";
const poster = "/tour/seedlings.webp";

export function HomeTour() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  return (
    <>
      <a
        href={movie}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
              !dialog.current?.showModal || !video.current) return;
          event.preventDefault();
          dialog.current.showModal();
          // Start on the original tap. Native controls remain available if play is blocked.
          void video.current.play().catch(() => {});
        }}
        className="group mt-4 flex min-h-12 w-fit items-center gap-3 rounded-xl text-left text-sm font-bold text-[var(--pb-accent-2)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 lg:mt-0 lg:w-full lg:flex-col lg:gap-0 lg:overflow-hidden lg:border lg:border-[var(--pb-line)] lg:bg-[var(--pb-bg)]"
      >
        <span className="relative block w-20 shrink-0 overflow-hidden rounded-lg lg:w-full lg:rounded-none">
          <Image
            src={poster}
            alt=""
            width={640}
            height={480}
            unoptimized
            loading="eager"
            className="aspect-[8/5] w-full object-cover object-bottom lg:aspect-[4/3]"
          />
          <span className="absolute inset-x-0 top-[15%] mx-auto grid size-8 place-items-center rounded-full border-2 border-white bg-[var(--pb-accent-2)] text-white shadow-sm transition-colors group-hover:bg-[var(--pb-primary)] lg:size-14">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-0.5 size-5 fill-current lg:size-8">
              <path d="M6 3.8a1 1 0 0 1 1.5-.87l14 8.2a1 1 0 0 1 0 1.74l-14 8.2A1 1 0 0 1 6 20.2Z" />
            </svg>
          </span>
        </span>
        <span className="lg:py-3">Watch the 1-minute tour</span>
      </a>
      <dialog
        ref={dialog}
        aria-labelledby="tour-title"
        onClose={() => {
          const player = video.current;
          if (player) {
            player.pause();
            player.currentTime = 0;
          }
        }}
        className="fixed inset-0 m-auto max-h-[96dvh] max-w-[96vw] overflow-y-auto overscroll-contain rounded-2xl bg-[var(--pb-surface)] text-[var(--pb-ink)] shadow-xl backdrop:bg-black/75"
        style={{ width: "min(54rem, max(22rem, calc(133.33dvh - 12rem)))" }}
      >
        <header className="flex items-center justify-between gap-2 px-4 py-1.5">
          <h2 id="tour-title" className="pb-display text-lg sm:text-xl">A minute with PermaBrella</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close video"
            className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-[var(--pb-bg)]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <video
          ref={video}
          src={movie}
          poster={poster}
          width={1088}
          height={816}
          preload="none"
          controls
          playsInline
          aria-labelledby="tour-title"
          className="aspect-[4/3] max-h-[calc(100dvh-8rem)] w-full bg-black object-contain"
        >
          <track kind="captions" src="/tour/permabrella.vtt" srcLang="en" label="English" />
        </video>
        <div className="px-4 py-1.5 text-sm">
          <details>
            <summary className="cursor-pointer py-3 font-bold text-[var(--pb-accent-2)]">Read the transcript</summary>
            <div className="space-y-3 pb-4 text-base leading-relaxed">
              <p>Got a few spare tomato seedlings? Here’s how to find them a home with PermaBrella.</p>
              <p>On the homepage, tap ‘Give, swap or ask’. Choose ‘I’d like to swap’, then sign in or create a free account.</p>
              <p>Say what you’ve got, and what you’d like in return. How about a few basil cuttings?</p>
              <p>Choose your nearest town and add a public contact option. Keep your street address private. Once you’ve made the swap, open your listing and tap ‘Mark complete’.</p>
              <p>Want to meet other growers? Search for ‘Mullum garden’ to find a community garden nearby.</p>
              <p>In Events, filter by date and pick a gathering. Tap ‘Add to calendar’, then check if you need to book.</p>
              <p>Try Land Connect for growing space, Grants for funding, and Discuss for local advice.</p>
              <p>For the week ahead, open the weekly digest. Share it with a neighbour.</p>
              <p>What could you share today?</p>
              <p><a href={movie} download className="font-semibold text-[var(--pb-accent-2)] underline">Download video (MP4, 4.9 MB)</a></p>
            </div>
          </details>
        </div>
      </dialog>
    </>
  );
}
