import { Toast } from "../components/Toast";

export default {
  title: "Components/Toast",
  component: Toast,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: "A short note at the bottom of the screen that confirms a change and goes away after 2 s. Same look as the SyncNotice; slides up (200 ms). For now it confirms the alerts button." } } },
  argTypes: {
    text: { control: "text", description: "The message", table: { type: { summary: "string" } } },
    inline: { control: false, description: "Show in place instead of fixed at the bottom (preview only)", table: { type: { summary: "boolean" } } },
  },
  args: { text: "Sound alerts off", inline: true },
};

export const Site = { args: { text: "Sound alerts off" }, parameters: { docs: { description: { story: "On the site: Sound alerts off / Sound alerts on." } } } };
export const Activity = { args: { text: "Sound alerts off (only for you)" }, parameters: { docs: { description: { story: "In the Discord Activity, where the setting is personal and doesn't mute the others." } } } };
