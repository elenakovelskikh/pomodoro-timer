import React from "react";
import { ShareButton } from "../components/ShareButton";
import { SoundToggle } from "../components/SoundToggle";
import { SettingsButton } from "../components/Settings";
import { Toast } from "../components/Toast";
import { Live } from "./Live";

export default {
  title: "Components/ShareButton",
  component: ShareButton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Only in the timer Activity, in the top right corner to the left of the sound button. A press opens Discord's own window (not in Storybook), where people pick a friend or a chat for the Activity's link; the message is \"Let's focus together!\". The link opens the Activity, not necessarily the room it was sent from. If Discord can't open the window, a toast says so.",
      },
    },
  },
  argTypes: {
    onClick: { control: false, description: "Opens Discord's share window", table: { type: { summary: "() => void" } } },
    inline: { control: false, description: "In normal flow instead of the corner (preview only)", table: { type: { summary: "boolean" } } },
  },
  args: { inline: true },
};

export const Default = { render: (args) => <div className="p-12"><ShareButton {...args} /></div> };

export const InTheCorner = {
  name: "With its neighbors",
  render: () => (
    <div className="relative w-80 h-32">
      <ShareButton />
      <Live value={false}>{(muted, setMuted) => <SoundToggle muted={muted} onChange={setMuted} activity />}</Live>
      <SettingsButton />
    </div>
  ),
};

export const Failed = { name: "Couldn't open", render: () => <Toast inline text="Sharing didn't open" /> };
