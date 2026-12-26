import React from "react";
import { RETRO_MODES, formatTime } from "../tokens";
import { RetroRing } from "./RetroRing";
import { VolumeOffIcon } from "./Icons";

// Retro Activity only: the small tile it becomes when it's minimised next to the participants'
// video, without the controls. The speaker timer is large in the middle, the meeting timer a small
// ring with just its time in the bottom right corner. Once a break has been started, and through
// its "Break complete", the whole tile is the break timer (breakStarted); a break that is only
// lined up stays the small ring. alertsOff: this participant muted the sound alerts; the struck-through
// speaker shows in the top right corner, as on the timer Activity's tile.
//
// The sizes are worked out as in discord-retro/index.html: the full-size 18rem rings are scaled
// down, and the big one shrinks until the two circles don't touch.
const REM = 16; // the root font size in px
const RING = 18 * REM;

const modeVars = (mode) => ({
  "--mode-text": RETRO_MODES[mode].text,
  "--mode-accent": RETRO_MODES[mode].accent,
  "--mode-accent-hover": RETRO_MODES[mode].accentHover,
});

export function RetroTile({
  width = 240, height = 240,
  role = "speaker", speakerSecondsLeft = 185, timeUp = false,
  meetingMode = "meeting", meetingSecondsLeft = 975, breakStarted = false, breakComplete = false, alertsOff = false,
}) {
  const side = Math.min(width, height);
  // the small ring's sizes are set for a 15rem tile; a smaller tile gets all of them scaled down
  const f = Math.min(1, side / (15 * REM));
  const small = Math.max(0.22 * side + 0.25 * REM * f, 3.5 * REM * f);
  const smallK = small / RING;
  const smallStroke = (0.25 * REM * f * 280) / RING / smallK; // 0.25rem in the drawing's 280 units
  const smallR = (120 / 280) * small + 0.125 * REM * f; // to the outer edge of its line
  // a wide tile is laid out like a square one: the corner is that of the square in its middle
  const smallC = { x: (width + side) / 2 - 0.125 * REM * f - smallR, y: (height + side) / 2 - 0.125 * REM * f - smallR };

  const labelH = 1.25 * 1.25 * REM; // type-mode-label's line
  const groupH = labelH + 1.5 * REM + RING;
  const bigGap = (k) => {
    const cy = height / 2 + (labelH + 1.5 * REM + RING / 2 - groupH / 2) * k - 0.25 * REM * f;
    return Math.hypot(smallC.x - width / 2, smallC.y - cy) - (125 / 280) * RING * k - smallR;
  };
  const breakOn = meetingMode === "break" && (breakStarted || breakComplete);
  let bigK = Math.min((width * 0.92) / RING, (height * 0.92) / ((1.25 + 1.5 + 18) * REM));
  if (!breakOn) while (bigK > 0.1 && bigGap(bigK) < 0.25 * REM * f) bigK *= 0.98;

  const bigMode = breakOn ? "break" : role;
  return (
    <div className="relative flex items-center justify-center bg-page overflow-hidden" style={{ width, height }}>
      {alertsOff && (
        <span role="img" aria-label="Sound alerts off" className="absolute text-secondary" style={{ top: Math.max(4, 12 * bigK), right: Math.max(4, 12 * bigK) }}>
          <VolumeOffIcon size={Math.max(12, 20 * bigK)} />
        </span>
      )}
      <div className="shrink-0" style={{ transform: `scale(${bigK})` }}>
        <section aria-label={breakOn ? "Break timer" : "Speaker timer"} className="w-72 flex flex-col items-center" style={modeVars(bigMode)}>
          <div className="type-mode-label uppercase text-mode">{RETRO_MODES[bigMode].label}</div>
          {/* the speaker's ring sits 0.25rem closer to its label */}
          <div className="mt-6" style={breakOn ? undefined : { transform: `translateY(${(-0.25 * f) / bigK}rem)` }}>
            {breakOn
              ? <RetroRing mode="break" secondsLeft={meetingSecondsLeft} ended={breakComplete} />
              : <RetroRing mode={role} secondsLeft={speakerSecondsLeft} ended={timeUp} />}
          </div>
        </section>
      </div>
      {!breakOn && (
        <section aria-label="Meeting timer" className="absolute w-72 h-72"
          style={{ ...modeVars(meetingMode), left: smallC.x - small / 2, top: smallC.y - small / 2, transform: `scale(${smallK})`, transformOrigin: "top left" }}>
          <RetroRing mode={meetingMode} secondsLeft={meetingSecondsLeft} stroke={smallStroke}>
            <div className="font-bold tabular-nums text-primary" style={{ fontSize: `${(0.75 * f) / smallK}rem`, lineHeight: 1 }}>
              {formatTime(meetingSecondsLeft)}
            </div>
          </RetroRing>
        </section>
      )}
    </div>
  );
}
