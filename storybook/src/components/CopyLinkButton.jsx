import React from "react";

// "Copy app link", only in the timer Activity's footer, before Request a feature or report a bug and Privacy Policy. Copies the address of the
// Activity's page in Discord's app directory for sending to friends; a toast says "Link copied" (or
// "Couldn't copy the link"). Looks like the footer link next to it.
export function CopyLinkButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center min-h-6 type-caption text-secondary hover:text-label underline">
      Copy app link
    </button>
  );
}
