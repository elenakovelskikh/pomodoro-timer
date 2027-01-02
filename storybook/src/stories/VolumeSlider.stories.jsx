import { Live } from "./Live";
import { VolumeSlider } from "../components/VolumeSlider";

export default {
  title: "Components/VolumeSlider",
  component: VolumeSlider,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: "The volume of one sound, 10 to 100% in steps of 10. Never 0: turning a sound off is its switch's job. In the app the sound plays when the slider is let go." } } },
  argTypes: {
    label: { control: "text", description: "What it is the volume of (for screen readers)", table: { type: { summary: "string" } } },
    value: { control: { type: "range", min: 10, max: 100, step: 10 }, description: "Percent", table: { type: { summary: "number" } } },
    onChange: { control: false, description: "Called with the new value", table: { type: { summary: "(value: number) => void" } } },
    onDone: { control: false, description: "Called when the slider is let go", table: { type: { summary: "() => void" } } },
  },
  args: { label: "Sound alerts", value: 50 },
  render: (args) => <div className="w-80"><Live value={args.value}>{(value, setValue) => <VolumeSlider {...args} value={value} onChange={setValue} />}</Live></div>,
};

export const Default = {};
