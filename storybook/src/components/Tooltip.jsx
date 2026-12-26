import React, { useState, useEffect, useRef } from "react";

// Names what an icon-only button does: white, with a faint hairline (border-faint) and a soft
// shadow, in type-caption. Shows on hover after a 0.3s pause (only on devices that can hover) and
// at once on keyboard focus, and fades out 0.5s after the pointer leaves the button and the
// tooltip (the pointer can move onto it); screen readers get the button's own name instead. When the text changes (the button was just pressed and now does the
// opposite), it hides and comes back with the new text once the press animation is over, ~0.4s later.
// side: "top" (centered above) or "bottom-end" (below, right-aligned, for the corner button).
// hideOnPress: gone after a
// press until the pointer (or keyboard focus) leaves and comes back, for buttons pressed many times.
// open: always shown (for Storybook).
export function Tooltip({ text, side = "top", className = "", inert, open = false, hideOnPress = false, children }) {
  const [hold, setHold] = useState(false);
  const [pressed, setPressed] = useState(false);
  const firstText = useRef(text);
  useEffect(() => {
    if (text === firstText.current) return;
    firstText.current = text;
    setHold(true);
    const release = setTimeout(() => setHold(false), 100);
    return () => clearTimeout(release);
  }, [text]);
  const place = side === "top" ? "bottom-full mb-2 left-1/2 -translate-x-1/2" : "top-full mt-1 right-0";
  // the tooltip is placed against the wrapper; one positioned by className already anchors it
  const anchor = /\b(absolute|fixed)\b/.test(className) ? "" : "relative";
  return (
    <span
      inert={inert ? "" : undefined}
      className={`has-tip ${anchor} inline-flex ${className}`}
      onClick={hideOnPress ? (e) => e.target.closest("button") && setPressed(true) : undefined}
      onPointerLeave={hideOnPress ? () => setPressed(false) : undefined}
      onBlur={hideOnPress ? () => setPressed(false) : undefined}
    >
      {children}
      <span
        aria-hidden="true"
        className={`tip ${hold || pressed ? "tip-hold" : ""} ${place} px-2 py-1 rounded-lg bg-page text-primary border border-faint type-caption`}
        style={{ boxShadow: "0 2px 6px rgb(0 0 0 / 0.08)", ...(open && !hold ? { opacity: 1, visibility: "visible" } : {}) }}
      >
        {text}
      </span>
    </span>
  );
}
