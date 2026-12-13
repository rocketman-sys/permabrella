"use client";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { REGIONS } from "@/lib/regions";
import { intents, categories, terms, type Intent, type Terms } from "@/lib/exchange/options";
import { createOfferingAction, type FormState } from "../actions";

const box = "min-w-0 space-y-4 rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 sm:p-6";
const label = "block min-w-0 text-sm font-semibold";
const field = "mt-1 min-h-11 min-w-0 text-base font-normal";
export function OfferingForm({ initial }: { initial: Intent }) {
  const [intent, setIntent] = useState(initial);
  const [mode, setMode] = useState<Terms>("arrangement");
  const [category, setCategory] = useState("");
  const [state, formAction, pending] = useActionState<FormState, FormData>(createOfferingAction, null);
  const swap = intent === "swap";
  const free = category === "free";
  const chosen = swap ? "swap" : free ? "gift" : mode;
  const copy = intents[intent];
  return (
    <form className="space-y-4" action={formAction} onReset={(event) => event.preventDefault()}>
      <section className={box}>
        <fieldset className="min-w-0">
          <legend className="mb-2 font-bold">What would you like to do?</legend>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(intents) as Intent[]).map((k) => (
              <label className="cursor-pointer" key={k}>
                <input
                  className="peer sr-only"
                  type="radio"
                  name="intent"
                  value={k}
                  checked={intent === k}
                  onChange={() => {
                    setIntent(k);
                    if (k === "swap" && free) setCategory("");
                  }}
                />
                <span className="flex min-h-11 items-center justify-center rounded-lg border border-[var(--pb-line)] text-sm font-semibold peer-checked:bg-[var(--pb-accent-2)] peer-checked:text-white peer-focus-visible:outline-2">
                  {intents[k].label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={swap || free ? "" : "grid gap-4 sm:grid-cols-2"}>
          <label className={label}>
            Category
            <Select
              className={field}
              required
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Choose a category</option>
              {Object.entries(categories)
                .filter(([key]) => !swap || key !== "free")
                .map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
            </Select>
          </label>
          {swap || free ? (
            <input type="hidden" name="terms" value={chosen} />
          ) : (
            <label className={label}>
              Terms
              <Select
                className={field}
                name="terms"
                value={chosen}
                onChange={(e) => setMode(e.target.value as Terms)}
              >
                {Object.entries(terms)
                  .filter(([key]) => key !== "swap")
                  .map(([key, value]) => (
                    <option key={key} value={key}>
                      {key === "borrow" && intent === "offer" ? "Lend" : value}
                    </option>
                  ))}
              </Select>
            </label>
          )}
        </div>
        <label className={label}>
          Title
          <Input name="title" className={field} maxLength={150} placeholder={copy.example} required />
        </label>
        {swap && (
          <label className={label}>
            What would you like in return?
            <Input
              name="inReturn"
              className={field}
              maxLength={180}
              required
              placeholder="A bunch of fresh herbs"
            />
          </label>
        )}
        <label className={label}>
          Details
          <span className="mt-1 block font-normal text-[var(--pb-ink-soft)]">
            {copy.details}{" "}
            {chosen === "paid"
              ? "Include the price or rate."
              : chosen === "borrow"
                ? "Mention when you’d like it returned."
                : ""}
          </span>
          <textarea
            name="description"
            required
            maxLength={3000}
            rows={4}
            className={`${field} w-full rounded-lg border border-[var(--pb-line)] bg-white p-3`}
          />
        </label>
      </section>
      <section className={box}>
        <h2 className="pb-display text-xl">Where and when</h2>
        <label className={label}>
          Nearest town
          <Select name="region" defaultValue="" required className={field}>
            <option value="">Choose an area</option>
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        </label>
        <label className={label}>
          Locality or pickup area
          <Input
            name="locationDetail"
            className={field}
            maxLength={160}
            placeholder="Village or suburb only"
          />
        </label>
        <p className="text-sm">
          Share your exact address privately. Include your locality if you selected Other.
        </p>
        <label className={label}>
          Expiry (optional)
          <Input name="expiresAt" type="datetime-local" className={field} />
        </label>
        <p className="text-sm">
          Leave blank for 30 days, or set an expiry in NSW time. You can renew or close your listing on the
          Exchange.
        </p>
      </section>
      <section className={box}>
        <h2 className="pb-display text-xl">How can people reach you?</h2>
        <p className="text-sm">
          Add at least one contact option. Only enter details you’re comfortable sharing publicly. Keep them out of the description, which stays visible after the listing closes.
        </p>
        <label className={label}>
          Phone
          <Input className={field} name="contactPhone" type="tel" maxLength={28} />
        </label>
        <label className={label}>
          Email
          <Input className={field} name="contactEmail" type="email" maxLength={254} />
        </label>
        <label className={label}>
          Other contact instructions
          <Input className={field} name="contactMethod" maxLength={300} />
        </label>
        <label className={label}>
          Contact or website link
          <Input className={field} name="externalUrl" type="url" maxLength={2048} placeholder="https://" />
        </label>
        <details>
          <summary className="cursor-pointer py-2 text-sm font-semibold text-[var(--pb-accent-2)]">
            Image for link previews (optional)
          </summary>
          <label className={label}>
            Public image URL
            <Input className={field} name="imageUrl" type="url" placeholder="https://" maxLength={2048} />
          </label>
        </details>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="size-5 shrink-0" name="publicContact" value="yes" required />I
          agree to publish this listing and the contact details I entered.
        </label>
        {state?.error && (
          <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-red-800">
            {state.error}
          </p>
        )}
        <Button disabled={pending} type="submit" className="w-full">
          {pending ? "Publishing…" : `Publish ${copy.label.toLowerCase()}`}
        </Button>
      </section>
    </form>
  );
}
