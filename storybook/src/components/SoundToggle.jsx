import React, { useState, useEffect, useId } from "react";
import { Tooltip } from "./Tooltip";
import { Toast } from "./Toast";
import { SPEAKER } from "./Icons";

// The speaker with its waves, struck through when muted. On a press the slash draws itself in
// (250ms; retracts when unmuting), the speaker rocks and the waves ripple outward (380ms). A mask
// cuts a gap around the slash, whatever the background.
export function SoundIcon({ muted, animate = 0 }) {
  const maskId = useId();
  // The slash draws in by sliding a one-length dash onto the path. The gap after it is 3, not 1: with
  // a gap of 1 the next dash starts exactly at the path's end, and Safari/iOS draws that zero-length
  // dash as a round-cap dot by the speaker even when the slash is hidden.
  const slash = { strokeDasharray: "1 3", strokeDashoffset: muted ? 0 : 1.05, transition: "stroke-dashoffset 250ms ease-out" };
  return (
    <svg
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false" style={{ width: "1.25rem", height: "1.25rem" }}
    >
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <path d="m2 2 20 20" stroke="black" strokeWidth="6" pathLength="1" style={slash} />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path key={`s${animate}`} d={SPEAKER} className={animate ? "speaker-wiggle" : ""} />
        <path key={`w${animate}`} d="M16 9a5 5 0 0 1 0 6" className={animate ? "wave-ripple" : ""} />
        <path key={`W${animate}`} d="M19.364 18.364a9 9 0 0 0 0-12.728" className={animate ? "wave-ripple-late" : ""} />
      </g>
      <path d="m2 2 20 20" pathLength="1" style={slash} />
    </svg>
  );
}

// Mutes the end-of-round alerts on this device only (a personal setting, remembered in the
// browser; in the Activity it isn't shared with the room). Sits to the left of the Settings gear;
// tertiary button colors, no background. A toggle: its name stays "Mute sound alerts" and aria-pressed
// says whether it's on; the tooltip says what a press will do. A press also plays a short sound
// (a dull knock when muting, two notes when unmuting; not in Storybook) and shows a toast:
// "Sound alerts off" / "Sound alerts on", with "(only for you)" in the Activity.
// ticking: in the timer Activity, where there is ticking too, the button switches both sounds off and
// back on, and is struck through only while both are off; its texts say "sound", not "sound alerts".
// inline: in normal flow instead of the corner, and the toast under it (for Storybook).
export function SoundToggle({ muted = false, onChange = () => {}, activity = false, ticking = false, inline = false }) {
  const texts = ticking
    ? { mute: "Mute all sounds", unmute: "Turn sound on", off: "All sounds off", on: "Sound on" }
    : { mute: "Mute sound alerts", unmute: "Unmute sound alerts", off: "Sound alerts off", on: "Sound alerts on" };
  const [presses, setPresses] = useState(0);
  const [toastOn, setToastOn] = useState(false);
  useEffect(() => {
    if (!presses) return;
    setToastOn(true);
    const hide = setTimeout(() => setToastOn(false), 2000);
    return () => clearTimeout(hide);
  }, [presses]);
  return (
    <div className={inline ? "flex flex-col items-end gap-6 w-56" : ""}>
      <Tooltip text={muted ? texts.unmute : texts.mute} side="bottom-end" className={inline ? "" : "absolute top-3 right-14 z-10"}>
        <button
          type="button"
          onClick={() => {
            onChange(!muted);
            setPresses((n) => n + 1);
          }}
          aria-pressed={muted}
          aria-label={texts.mute}
          className="flex items-center justify-center w-11 h-11 rounded-full text-button-tertiary hover:text-button-tertiary-hover"
        >
          <SoundIcon muted={muted} animate={presses} />
        </button>
      </Tooltip>
      {inline ? (
        <div className="h-7 self-center">{toastOn && <Toast inline text={`${muted ? texts.off : texts.on}${activity ? " (only for you)" : ""}`} />}</div>
      ) : (
        toastOn && <Toast text={`${muted ? texts.off : texts.on}${activity ? " (only for you)" : ""}`} />
      )}
    </div>
  );
}
