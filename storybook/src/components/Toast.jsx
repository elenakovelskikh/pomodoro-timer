import React from "react";

// A short dark note at the bottom of the screen that confirms a change, then goes away after 2s.
// Same look as the SyncNotice (bg-notice, text-notice, type-caption), slides up (toast-in).
// It's a status region, so screen readers announce it. `inline` renders it in normal flow (for
// Storybook); in the app it sits fixed at the bottom, centered.
export function Toast({ text, inline = false }) {
  return (
    <div className={`${inline ? "" : "fixed inset-x-0 bottom-6 z-50"} flex justify-center pointer-events-none`}>
      <span role="status" className="toast-in px-3 py-1 rounded-full bg-notice text-notice type-caption whitespace-nowrap">
        {text}
      </span>
    </div>
  );
}
