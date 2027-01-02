import React, { useId } from "react";
import { RadioGroup } from "./RadioGroup";
import { SoundSettings } from "./SoundSettings";
import { Tooltip } from "./Tooltip";
import { SettingsIcon } from "./Icons";
import { MODE_COLORS } from "../tokens";

// each language in its own language, so anyone can find theirs
const LANG_OPTIONS = [
  { value: "en", label: "English" },
  { value: "ru", label: "Русский" },
  { value: "de", label: "Deutsch" },
];
const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

// The gear in the page's top right corner (site, timer Activity, Retro timers). It opens a popup with this
// device's personal settings: language (default: the browser's) and theme (default: System, i.e. the
// device's); the sound has its own button, SoundToggle. The timer Activity also has the two sounds here
// (sounds, see SoundSettings). They are kept in the browser's storage and, in the Activity,
// never shared with the room. A choice is seen at once; Apply keeps it, and Cancel,
// Escape or a click on the veil puts everything back. In the app the popup is a native modal <dialog>: the page behind it is inert,
// and focus goes back to the gear when it closes.
// Pure view: values and handlers come from props. `inline` renders the gear in normal flow
// instead of the corner (Storybook).
export function SettingsButton({ onClick, inline = false }) {
  return (
    <Tooltip text="Settings" side="bottom-end" className={inline ? "" : "absolute top-3 right-3"}>
      <button
        type="button"
        onClick={onClick}
        aria-haspopup="dialog"
        aria-label="Settings"
        className="flex items-center justify-center w-11 h-11 rounded-full text-button-tertiary hover:text-button-tertiary-hover"
      >
        <SettingsIcon size={20} />
      </button>
    </Tooltip>
  );
}

export function SettingsPanel({ lang = "en", onLangChange = () => {}, theme = "system", onThemeChange = () => {}, onCancel = () => {}, onApply = () => {}, activity = false, sounds, onSoundsChange }) {
  const titleId = useId();
  return (
    <div role="dialog" aria-labelledby={titleId} className="w-[calc(100vw-3rem)] max-w-[26rem] bg-page rounded-2xl border border-subtle shadow-xl p-6 flex flex-col gap-6">
      <div>
        <h2 id={titleId} className="type-heading text-primary">Settings</h2>
        {/* in the Activity the timer is shared, the settings aren't */}
        {activity && <p className="type-body text-secondary mt-3">{sounds
          ? "These settings are only for you. Other participants keep their own language, theme and sounds."
          : "These settings are only for you. Other participants keep their own language and theme."}</p>}
      </div>
      <RadioGroup label="Language" options={LANG_OPTIONS} value={lang} onChange={onLangChange} />
      <RadioGroup label="Theme" options={THEME_OPTIONS} value={theme} onChange={onThemeChange} />
      {sounds && <SoundSettings sounds={sounds} onChange={onSoundsChange} />}
      <div className="w-full mt-4 flex flex-wrap-reverse gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="grow h-11 px-6 rounded-xl bg-button-secondary type-button text-button-secondary hover:text-button-secondary-hover hover:bg-button-secondary-hover whitespace-nowrap"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onApply}
          className="grow-[999] h-11 px-6 rounded-xl text-button-primary type-button bg-button-primary hover:bg-button-primary-hover whitespace-nowrap"
          style={{ boxShadow: `0 2px 8px -2px ${MODE_COLORS.focus.shadow}59` }}
        >
          Apply
        </button>
      </div>
    </div>
  );
}
