"use client";
import { useActionState } from "react";
import { manageExchangeAction } from "../actions";
export function ManageExchange({ id, version, closed }: { id: string; version: string; closed: boolean }) {
  const [state, action, pending] = useActionState(manageExchangeAction, null);
  return (
    <form
      action={action}
      className="mb-4 rounded-xl border border-[var(--pb-line)] bg-[var(--pb-surface)] p-4 text-sm"
    >
      <h2 className="font-bold">Your listing</h2>
      <p className="mt-1">
        {closed
          ? "Relisting makes the details and contact information public again for 30 days."
          : "Still available? Confirm for at least another 30 days, or mark it complete to take it off the current board."}
      </p>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={version} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          name="operation"
          value="renew"
          disabled={pending}
          className="min-h-11 rounded-lg bg-[var(--pb-accent-2)] px-4 font-semibold text-white"
        >
          {closed ? "Relist for 30 days" : "Confirm & renew"}
        </button>
        {!closed && (
          <button
            name="operation"
            value="close"
            disabled={pending}
            className="min-h-11 rounded-lg border border-[var(--pb-line)] px-4 font-semibold"
          >
            Mark complete
          </button>
        )}
      </div>
      {state?.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
