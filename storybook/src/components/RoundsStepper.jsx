import React, { useId } from "react";
import { MinusIcon, PlusIcon } from "./Icons";
import { Tooltip } from "./Tooltip";

// value: a number of rounds, or null for "no limit" (shown as the infinity sign).
// The value is a polite live region, read out after each press. Both buttons have tooltips.
// hideLabel: the label is only read out (when the popup's title already says it).
export function RoundsStepper({ label = "Label", value = null, onChange = () => {}, hideLabel = false }) {
  const labelId = useId();
  const noLimit = value === null;
  // The values go round in a loop: ∞ → 1 → 2 → … → 16 → ∞. "No limit" counts as more than 16,
  // so "+" at 16 gives ∞ and "−" at ∞ gives 16; "+" at ∞ starts again from 1, "−" at 1 gives ∞.
  // Neither button is ever disabled.
  const fewer = () => onChange(noLimit ? 16 : value === 1 ? null : value - 1);
  const more = () => onChange(noLimit ? 1 : value === 16 ? null : value + 1);
  // the buttons sit inside the 1px frame, so their corners are 1px tighter than its rounded-xl
  const step =
    "w-11 h-11 flex items-center justify-center bg-button-secondary text-button-secondary hover:text-button-secondary-hover hover:bg-button-secondary-hover";
  return (
    <div role="group" aria-labelledby={labelId} className="w-full flex flex-col items-start gap-2">
      <div id={labelId} className={hideLabel ? "sr-only" : "type-control text-label"}>{label}</div>
      <div className="flex items-stretch rounded-xl border border-subtle">
        <Tooltip text="Remove a round" hideOnPress>
          <button type="button" aria-label="Remove a round" onClick={fewer} className={`${step} rounded-l-[calc(0.75rem-1px)]`}>
            <MinusIcon size={20} />
          </button>
        </Tooltip>
        <span className="w-28 flex items-center justify-center border-x border-subtle" aria-live="polite" aria-atomic="true">
          <span className="flex items-baseline gap-1.5 tabular-nums">
            {noLimit ? (
              <>
                <span className="type-heading text-primary" aria-hidden="true">∞</span>
                <span className="sr-only">No limit</span>
              </>
            ) : (
              <>
                <span className="type-heading text-primary">{value}</span>
                <span className="type-body text-primary">{value === 1 ? "round" : "rounds"}</span>
              </>
            )}
          </span>
        </span>
        <Tooltip text="Add a round" hideOnPress>
          <button type="button" aria-label="Add a round" onClick={more} className={`${step} rounded-r-[calc(0.75rem-1px)]`}>
            <PlusIcon size={20} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
