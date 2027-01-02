import React from "react";

// Volume, 10 to 100%: never 0, turning a sound off is the switch's job. label: what it's the volume
// of, for screen readers. onDone: let go, e.g. to play the sound at the new volume.
export function VolumeSlider({ label = "Sound", value = 50, onChange = () => {}, onDone }) {
  return (
    <label className="block">
      <span className="flex justify-between type-body text-label">
        <span>Volume</span>
        <span className="tabular-nums text-secondary">{value}%</span>
      </span>
      <input
        type="range" min={10} max={100} step={10} value={value}
        aria-label={`${label}: Volume`}
        aria-valuetext={`${value}%`}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={onDone}
        onKeyUp={(e) => /^(Arrow|Page|Home|End)/.test(e.key) && onDone?.()}
        className="slider"
        style={{ "--part": `${((value - 10) / 90) * 100}%` }}
      />
    </label>
  );
}
