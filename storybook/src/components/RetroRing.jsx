import React, { useId } from "react";
import { RETRO_MODES, formatTime, formatShort } from "../tokens";

// Pure view of both retro rings: the meeting timer (meeting, break) and the speaker timer (speaker,
// commentator). The time limit comes from the mode: 25, 5, 5 and 2 minutes.
//   secondsLeft  speaker timer: below zero once the time is up; the time then stays at 00:00 with
//                an empty ring, and the caption gives the whole turn ("over time · total 6:15").
//                A finished meeting round just stays at 00:00.
//   ended        the end of a break or of a speaker's time, while the sound plays: the ring pulses
//                with "Break complete" / "Time's up". A meeting round ends silently, without it.
//   stroke       the line's thickness in the ring's 280-unit drawing (10 on the full-size ring);
//                the small meeting ring on the tile needs a thicker one, see RetroTile
//   children     shown inside instead of the emoji, time and caption (the small ring's time)
export function RetroRing({ mode = "meeting", secondsLeft = 975, round = 1, ended = false, stroke = 10, children }) {
  const uid = useId().replace(/:/g, "");
  const shadowId = `retro-tip-shadow-${uid}`;
  const bandId = `retro-band-${uid}`;

  const { emoji, minutes, arc: arcColor, ringTip } = RETRO_MODES[mode];
  const isTurn = mode === "speaker" || mode === "commentator";
  const showEnded = ended && mode !== "meeting";
  const total = minutes * 60;
  const empty = showEnded || secondsLeft <= 0;
  const progress = empty ? 1 : Math.max(0, 1 - secondsLeft / total);
  const caption = isTurn
    ? secondsLeft <= 0 ? `over time · total ${formatShort(total - secondsLeft)}` : formatShort(total)
    : mode === "meeting" ? `Round ${round}` : "";
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const tipDeg = (1 - progress) * 360;
  const shadowDeg = 1.5;
  const shadowCenter = {
    x: 140 + radius * Math.cos((shadowDeg * Math.PI) / 180),
    y: 140 + radius * Math.sin((shadowDeg * Math.PI) / 180),
  };
  const outer = radius + stroke / 2;
  const inner = radius - stroke / 2;

  return (
    <div className={`relative w-72 h-72 ${showEnded ? "animate-pulse" : ""}`}>
      <svg className="w-full h-full -rotate-90" viewBox="0 0 280 280" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={shadowId}>
            <stop offset="0%" stopColor={ringTip} stopOpacity="0.4" />
            <stop offset="45%" stopColor={ringTip} stopOpacity="0.11" />
            <stop offset="100%" stopColor={ringTip} stopOpacity="0" />
          </radialGradient>
          <clipPath id={bandId}>
            <path
              clipRule="evenodd"
              d={`M 140 ${140 - outer} a ${outer} ${outer} 0 1 0 0.01 0 Z
                  M 140 ${140 - inner} a ${inner} ${inner} 0 1 0 0.01 0 Z`}
            />
          </clipPath>
        </defs>
        <circle cx="140" cy="140" r={radius} fill="none" className="stroke-ring-track" strokeWidth={stroke} />
        <circle
          cx="140" cy="140" r={radius} fill="none" stroke={arcColor} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * progress}
          style={{ transition: "stroke-dashoffset 1s linear" }}
        />
        <g
          style={{
            transform: `rotate(${tipDeg}deg)`,
            transformOrigin: "140px 140px",
            transition: "transform 1s linear",
            display: empty ? "none" : undefined,
          }}
        >
          <circle cx={shadowCenter.x} cy={shadowCenter.y} r={stroke * 0.8} fill={`url(#${shadowId})`} clipPath={`url(#${bandId})`} />
          <circle cx={140 + radius} cy="140" r={stroke / 2} fill={arcColor} />
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children ?? (showEnded ? (
          <>
            <div className="type-emoji leading-[2.125rem]" aria-hidden="true">{isTurn ? "⏰" : "🙌"}</div>
            <div className="type-body text-secondary mt-1">{isTurn ? "Time's up" : "Break complete"}</div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-center gap-1 h-[1.875rem] mb-3" aria-hidden="true">
              {emoji.map((e, i) => <span key={i} className="type-emoji">{e}</span>)}
            </div>
            <div className="type-display tabular-nums text-primary">{formatTime(Math.max(0, secondsLeft))}</div>
            <div className="flex items-center justify-center type-body text-secondary h-[1.875rem] mt-3">{caption}</div>
          </>
        ))}
      </div>
    </div>
  );
}
