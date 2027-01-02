import React, { useId } from "react";

// An on/off switch in the row of its heading, with a line of text under it
export function Switch({ label = "Label", hint = "", on = false, onChange = () => {} }) {
  const hintId = useId();
  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={hintId}
        onClick={() => onChange(!on)}
        className="w-full min-h-11 flex items-center justify-between gap-3 type-control text-label text-left"
      >
        {label}
        <span className="shrink-0 w-11 h-6 p-0.5 rounded-full transition-colors" style={{ backgroundColor: on ? "var(--bg-button-primary)" : "var(--text-button-tertiary)" }}>
          <span className={`block w-5 h-5 rounded-full bg-[#fff] transition-transform ${on ? "translate-x-5" : ""}`} />
        </span>
      </button>
      <p id={hintId} className="type-caption text-secondary">{hint}</p>
    </div>
  );
}
