import { Live } from "./Live";
import { SoundToggle } from "../components/SoundToggle";

export default {
  title: "Components/SoundToggle",
  component: SoundToggle,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Mutes the end-of-round alerts on this device only; in the Discord Activity it isn't shared with the room. Sits in the page's top right corner, to the left of the Settings gear. A press draws the slash in (250 ms, retracts when unmuting), rocks the speaker and ripples the waves (380 ms), plays a short sound (a dull knock when muting, two notes when unmuting; not in Storybook) and shows a toast. In the timer Activity it switches both the alerts and the ticking, and is struck through only while both are off. Click to try.",
      },
    },
  },
  render: (args) => (
    <Live value={args.muted}>{(muted, setMuted) => <SoundToggle {...args} muted={muted} onChange={setMuted} />}</Live>
  ),
  argTypes: {
    muted: { control: "boolean", description: "Alerts off", table: { type: { summary: "boolean" } } },
    activity: { control: "boolean", description: "In the Discord Activity: the toast adds \"(only for you)\"", table: { type: { summary: "boolean" } } },
    ticking: { control: "boolean", description: "In the timer Activity: switches the ticking too", table: { type: { summary: "boolean" } } },
    onChange: { control: false, description: "Called with the new muted value", table: { type: { summary: "(muted: boolean) => void" } } },
    inline: { control: false, description: "In normal flow instead of the corner (preview only)", table: { type: { summary: "boolean" } } },
  },
  args: { muted: false, activity: false, ticking: false, inline: true },
};

export const AlertsOn = { name: "Sound alerts on" };
export const AlertsOff = { name: "Sound alerts off", args: { muted: true } };
export const InTheActivity = { name: "In the Retro Activity", args: { activity: true } };
export const InTheTimerActivity = { name: "In the timer Activity", args: { activity: true, ticking: true } };
