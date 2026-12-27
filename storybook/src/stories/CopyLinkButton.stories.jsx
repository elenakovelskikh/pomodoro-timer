import React from "react";
import { CopyLinkButton } from "../components/CopyLinkButton";
import { SoundToggle } from "../components/SoundToggle";
import { SettingsButton } from "../components/Settings";
import { Toast } from "../components/Toast";
import { Live } from "./Live";

export default {
  title: "Components/CopyLinkButton",
  component: CopyLinkButton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Only in the timer Activity, in the top right corner to the left of the sound button. A press copies the Activity's link (not in Storybook) and shows a toast. The link opens the Activity, not necessarily the room it was copied in.",
      },
    },
  },
  argTypes: {
    onClick: { control: false, description: "Copies the link", table: { type: { summary: "() => void" } } },
    inline: { control: false, description: "In normal flow instead of the corner (preview only)", table: { type: { summary: "boolean" } } },
  },
  args: { inline: true },
};

export const Default = { render: (args) => <div className="p-12"><CopyLinkButton {...args} /></div> };

export const InTheCorner = {
  name: "With its neighbors",
  render: () => (
    <div className="relative w-80 h-32">
      <CopyLinkButton />
      <Live value={false}>{(muted, setMuted) => <SoundToggle muted={muted} onChange={setMuted} activity />}</Live>
      <SettingsButton />
    </div>
  ),
};

export const Copied = { render: () => <Toast inline text="Link copied" /> };
export const Failed = { name: "Couldn't copy", render: () => <Toast inline text="Couldn't copy the link" /> };
