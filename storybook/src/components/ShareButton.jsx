import React from "react";
import { Tooltip } from "./Tooltip";
import { ShareIcon } from "./Icons";

// Only in the timer Activity, to the left of the sound button. Opens Discord's own window for sending
// the Activity's link to a friend or a chat; if Discord can't open it, a toast says "Sharing didn't
// open". Tertiary button colors, no background, like its neighbors.
// Pure view: `inline` renders it in normal flow instead of the corner (Storybook).
export function ShareButton({ onClick, inline = false }) {
  return (
    <Tooltip text="Share" side="bottom-end" className={inline ? "" : "absolute top-3 right-[6.25rem] z-10"}>
      <button
        type="button"
        onClick={onClick}
        aria-label="Share"
        className="flex items-center justify-center w-11 h-11 rounded-full text-button-tertiary hover:text-button-tertiary-hover"
      >
        <ShareIcon size={20} />
      </button>
    </Tooltip>
  );
}
