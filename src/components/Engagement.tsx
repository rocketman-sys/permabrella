"use client";

import { useEffect, useRef } from "react";
import { isMetric, type Metric } from "@/lib/engagement";
import { SITE_ORIGIN } from "@/lib/site";

function count(metric: Metric) {
  if (window.location.origin !== SITE_ORIGIN || navigator.doNotTrack === "1") return;
  void fetch("/api/engagement", {
    method: "POST",
    headers: { "X-PermaBrella-Action": metric },
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "origin",
  }).catch(() => {
    /* A failed count must never affect a visitor’s action. */
  });
}

export function ListingClicks() {
  useEffect(() => {
    function record(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const metric = event.target.closest("a[data-metric]")?.getAttribute("data-metric") ?? null;
      if (isMetric(metric)) count(metric);
    }
    document.addEventListener("click", record, true);
    return () => document.removeEventListener("click", record, true);
  }, []);
  return null;
}

export function SearchCount({ empty }: { empty: boolean }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    count(empty ? "search_empty" : "search_hit");
  }, [empty]);
  return null;
}
