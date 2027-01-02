import { Live } from "./Live";
import { Switch } from "../components/Switch";

export default {
  title: "Components/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: "Turns something on or off, in the row of its heading, with a line of text under it. The whole row can be pressed. In the timer Activity's Settings: sound alerts and ticking." } } },
  argTypes: {
    label: { control: "text", description: "Heading", table: { type: { summary: "string" } } },
    hint: { control: "text", description: "Text under it", table: { type: { summary: "string" } } },
    on: { control: "boolean", description: "Switched on", table: { type: { summary: "boolean" } } },
    onChange: { control: false, description: "Called with the new value", table: { type: { summary: "(on: boolean) => void" } } },
  },
  args: { label: "Sound alerts", hint: "When focus or a break ends.", on: true },
  render: (args) => <div className="w-80"><Live value={args.on}>{(on, setOn) => <Switch {...args} on={on} onChange={setOn} />}</Live></div>,
};

export const On = {};
export const Off = { args: { on: false } };
