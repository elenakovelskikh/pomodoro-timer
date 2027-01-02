import React from "react";
import { Switch } from "./Switch";
import { VolumeSlider } from "./VolumeSlider";
import { RadioGroup } from "./RadioGroup";

const TICK_OPTIONS = [
  { value: "ticktock", label: "Tick-tock" },
  { value: "light", label: "Light" },
  { value: "soft", label: "Soft" },
];

// The two sounds in the timer Activity's Settings: each has its switch and, while it's on, what belongs
// to it. In the app a change lets the sound be heard (not in Storybook). The switches are the only
// state: the speaker button (SoundToggle) turns both off and is struck through only while both are off.
export function SoundSettings({ sounds, onChange = () => {} }) {
  const { alerts, ticking, tick, alertsVolume, tickingVolume } = sounds;
  return (
    <>
      <section className="flex flex-col gap-3">
        <Switch label="Sound alerts" hint="When focus or a break ends." on={alerts} onChange={(on) => onChange({ alerts: on })} />
        {alerts && <VolumeSlider label="Sound alerts" value={alertsVolume} onChange={(v) => onChange({ alertsVolume: v })} />}
      </section>
      <section className="flex flex-col gap-3">
        <Switch label="Ticking" hint="One tick a second, only during focus. Only you hear it." on={ticking} onChange={(on) => onChange({ ticking: on })} />
        {ticking && (
          <>
            <RadioGroup label="Ticking sound" hideLabel small options={TICK_OPTIONS} value={tick} onChange={(v) => onChange({ tick: v })} />
            <VolumeSlider label="Ticking" value={tickingVolume} onChange={(v) => onChange({ tickingVolume: v })} />
          </>
        )}
      </section>
    </>
  );
}
