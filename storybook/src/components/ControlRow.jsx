import React, { useState } from "react";
import { PlayIcon, PauseIcon, RotateCcwIcon, SkipForwardIcon, StopIcon } from "./Icons";
import { IconButton } from "./IconButton";

// Reset / play-pause / skip. buttonLabel is "Pause", "Resume" or "Start": Pause is gray,
// Start and Resume are in the mode color. The retro speaker timer has Stop instead of Skip: it ends
// the turn and keeps the final time on screen; it's off until the turn has started.
// Each button has a tooltip with its name: "Reset round" / "Skip round" in Focus, "… break" in
// a break. The Reset arrow turns once on a press (reset-spin, 450ms), since resetting a paused
// 25:00 changes nothing else on screen.
export function ControlRow({ mode = "focus", buttonLabel = "Pause", disabled = false, endButton = "skip", stopDisabled = false, onReset, onPlayPause, onSkip, onStop }) {
  const running = buttonLabel === "Pause";
  // the retro timers (speaker, commentator, meeting) keep their own wording
  const unit = mode === "focus" ? "round" : mode === "break" || mode === "longBreak" ? "break" : null;
  const [spins, setSpins] = useState(0);
  return (
    <div className="flex items-center gap-5">
      <IconButton
        icon={<span key={spins} className={`flex ${spins ? "reset-spin" : ""}`}><RotateCcwIcon size={20} /></span>}
        label={unit ? `Reset ${unit}` : "Reset current round"}
        disabled={disabled}
        onClick={() => {
          setSpins((n) => n + 1);
          onReset?.();
        }}
      />
      <IconButton
        icon={running ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
        label={buttonLabel}
        variant={running ? "secondary" : "mode"}
        size="lg"
        mode={mode}
        disabled={disabled}
        onClick={onPlayPause}
      />
      {endButton === "stop" ? (
        <IconButton icon={<StopIcon size={20} />} label="Stop" disabled={disabled || stopDisabled} onClick={onStop} />
      ) : (
        <IconButton icon={<SkipForwardIcon size={20} />} label={unit ? `Skip ${unit}` : "Skip"} disabled={disabled} onClick={onSkip} />
      )}
    </div>
  );
}
