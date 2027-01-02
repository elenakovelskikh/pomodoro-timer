import { useState } from "react";
import { SettingsButton, SettingsPanel } from "../components/Settings";

export default {
  title: "Components/Settings",
  component: SettingsPanel,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "The gear in the page's top right corner (site, timer Activity and the Retro timers) opens this popup: language and theme for this device only (the sound has its own button, SoundToggle). Language starts as the browser's (English, Russian or German, else English), theme as the device's (System). Both are remembered in the browser and, in the Activity, not shared with the room; there a description under the title says so. The timer Activity also has the two sounds here, each with its own switch and volume. A choice is seen at once; Apply keeps it, and Cancel, Escape or a click on the veil puts everything back. In the app the popup is a native modal dialog, and focus goes back to the gear when it closes. The texts are shown in English here; in the app they follow the chosen language. Switching the theme here doesn't change Storybook: use the Theme button in the toolbar.",
      },
    },
  },
  argTypes: {
    lang: { control: "inline-radio", options: ["en", "ru", "de"], description: "Language", table: { type: { summary: '"en" | "ru" | "de"' } } },
    theme: { control: "inline-radio", options: ["system", "light", "dark"], description: "Theme", table: { type: { summary: '"system" | "light" | "dark"' } } },
    sounds: { control: "object", description: "The timer Activity's sounds: switches, tick sound, volumes", table: { type: { summary: "object" } } },
    activity: { control: "boolean", description: "In the Activities: the description that says the settings are personal" },
  },
  args: { lang: "en", theme: "system", activity: false },
  render: (args) => {
    const [v, setV] = useState(args);
    const set = (k) => (x) => setV((o) => ({ ...o, [k]: x }));
    return <SettingsPanel {...args} {...v} onLangChange={set("lang")} onThemeChange={set("theme")} onSoundsChange={(next) => set("sounds")({ ...v.sounds, ...next })} />;
  },
};

export const Popup = {};
export const PopupActivity = { name: "Popup, in the Retro Activity", args: { activity: true } };
export const PopupTimerActivity = {
  name: "Popup, in the timer Activity",
  args: { activity: true, sounds: { alerts: true, ticking: true, tick: "ticktock", alertsVolume: 100, tickingVolume: 50 } },
};
export const Button = {
  name: "Gear button",
  parameters: { docs: { description: { story: "Hover it, or Tab to it, for the tooltip." } } },
  render: () => <div className="p-12"><SettingsButton inline /></div>,
};
