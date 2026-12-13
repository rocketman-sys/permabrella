"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { eventSchedule, maxDates, repeats } from "@/lib/posts/series";
import { formatEventWhen } from "@/lib/posts/format";

export function EventSchedule() {
  const [start, setStart] = useState("");
  const [repeat, setRepeat] = useState("once");
  const [count, setCount] = useState("3");
  const repeating = repeat !== "once";
  const schedule = eventSchedule(start, repeat, count);
  return (
    <fieldset className="min-w-0 space-y-3 rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 text-sm">
      <legend className="px-1 font-bold">When</legend>
      <label className="block font-semibold">
        {repeating ? "First date and time" : "Date and time (optional)"}
        <Input
          type="datetime-local"
          name="eventDate"
          required={repeating}
          className="mt-1 min-w-0 font-normal"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </label>
      <p>
        Use NSW time.{" "}
        {repeating ? "Only publish dates you can confirm." : "Leave blank if the date is unconfirmed."}
      </p>
      <label className="block font-semibold">
        Repeats
        <Select
          name="repeat"
          className="mt-1 font-normal"
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
        >
          {Object.entries(repeats).map(([key, value]) => (
            <option key={key} value={key}>
              {value}
            </option>
          ))}
        </Select>
      </label>
      {repeating && (
        <>
          <label className="block font-semibold">
            Number of dates, including the first
            <Select
              name="count"
              className="mt-1 font-normal"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            >
              {Array.from({ length: maxDates - 1 }, (_, i) => (
                <option key={i} value={i + 2}>
                  {i + 2}
                </option>
              ))}
            </Select>
          </label>
          <div aria-live="polite">
            {schedule.dates ? (
              <ol className="list-decimal space-y-1 pl-5">
                {schedule.dates.map((d) => (
                  <li key={d?.toISOString()}>{formatEventWhen(d)}</li>
                ))}
              </ol>
            ) : (
              <p className="text-red-800">{schedule.error}</p>
            )}
          </div>
          <label key={start + repeat + count} className="flex min-h-11 items-start gap-2">
            <input
              type="checkbox"
              value="yes"
              required
              name="confirmDates"
              className="mt-0.5 size-5 shrink-0"
            />
            I’ve checked these dates. Publish a separate listing for each one.
          </label>
        </>
      )}
    </fieldset>
  );
}
