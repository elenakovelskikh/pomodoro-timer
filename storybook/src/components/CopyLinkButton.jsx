import React from "react";
import { Tooltip } from "./Tooltip";
import { LinkIcon } from "./Icons";

// Only in the timer Activity, to the left of the sound button. Copies the address of the Activity's
// page in Discord's app directory for sending to friends; a toast says "Link copied" (or "Couldn't copy the link"). Tertiary button colors, no
// background, like its neighbors.
// Pure view: `inline` renders it in normal flow instead of the corner (Storybook).
export function CopyLinkButton({ onClick, inline = false }) {
  return (
    <Tooltip text="Copy link" side="bottom-end" className={inline ? "" : "absolute top-3 right-[6.25rem] z-10"}>
      <button
        type="button"
        onClick={onClick}
        aria-label="Copy link"
        className="flex items-center justify-center w-11 h-11 rounded-full text-button-tertiary hover:text-button-tertiary-hover"
      >
        <LinkIcon size={20} />
      </button>
    </Tooltip>
  );
}
