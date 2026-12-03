import React from "react";
import { ALL_MODES } from "../tokens";
import { Tooltip } from "./Tooltip";

const SIZES = { md: "h-11 w-11", lg: "h-14 w-14" };
const VARIANTS = {
  secondary: "bg-button-secondary text-button-secondary hover:bg-button-secondary-hover hover:text-button-secondary-hover",
  mode: "bg-button-mode text-button-primary hover:bg-button-mode-hover",
};

// Round button with an icon: gray (secondary) or in the current mode color (mode).
// In the app, md is Reset and Skip, lg is the Play/Pause button between them.
// Disabled is aria-disabled, so a button keeps keyboard focus while it's briefly unavailable.
// The label is its accessible name and its tooltip (see Tooltip); tooltipOpen shows it always.
export function IconButton({ icon, label, variant = "secondary", size = "md", mode = "focus", disabled = false, onClick, tooltipOpen = false }) {
  return (
    <Tooltip text={label} open={tooltipOpen}>
    <button
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled || undefined}
      aria-label={label}
      className={`flex items-center justify-center rounded-full aria-disabled:opacity-40 aria-disabled:cursor-not-allowed ${SIZES[size]} ${VARIANTS[variant]}`}
      style={variant === "mode" ? { boxShadow: `0 2px 8px -2px ${ALL_MODES[mode].shadow}59` } : undefined}
    >
      {icon}
    </button>
    </Tooltip>
  );
}
