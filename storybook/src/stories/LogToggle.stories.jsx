import { Live } from "./Live";
import { LogToggle } from "../components/LogToggle";
import { HistoryLog } from "../components/HistoryLog";

const at = (h, m) => new Date(2026, 9, 6, h, m);
const sample = [
  { type: "focus", round: 1, start: at(10, 0), end: at(10, 25) },
  { type: "break", round: 1, start: at(10, 25), end: at(10, 30) },
  { type: "focus", round: 2, start: at(10, 30), end: at(10, 55) },
  { type: "longBreak", round: 2, start: at(10, 55), end: at(11, 25) },
];

// joined in the middle of the first round
const PARTLY = { own: { [+at(10, 30)]: 18 }, marks: { 2: ["You joined at 10:37"] } };

export default {
  title: "Components/Log",
  parameters: { docs: { description: { component: "Number of completed rounds. Opens the log of finished rounds with their times. In the timer Activity, someone who wasn't there for every round also sees how many were with them, their own minutes beside those rounds, and a line where they joined, left or came back." } } },
  component: LogToggle,
  tags: ["autodocs"],
  argTypes: {
    count: { control: { type: "number", min: 1 }, description: "Number of completed rounds", table: { type: { summary: "number" } } },
    open: { control: "boolean", description: "Log is open", table: { type: { summary: "boolean" } } },
    withYou: { control: { type: "number", min: 0 }, description: "Rounds this person was there for (timer Activity); shown only if fewer than all", table: { type: { summary: "number" } } },
    onClick: { control: false, description: "Toggle the log", table: { type: { summary: "() => void" } } },
  },
  // the toggle plus the log it controls; clicking flips `open`
  render: (args) => (
    <Live value={args.open}>
      {(open, setOpen) => (
        <div className="flex flex-col items-center gap-1">
          <LogToggle {...args} open={open} onClick={() => args.count > 0 && setOpen(!open)} />
          {open && args.count > 0 && <HistoryLog history={sample} {...(args.withYou < args.count && PARTLY)} />}
        </div>
      )}
    </Live>
  ),
  args: { count: 2, open: false },
};

export const Default = {};
export const Open = { args: { open: true } };
export const PartlyWithYou = { name: "Joined later (timer Activity)", args: { open: true, withYou: 1 } };
