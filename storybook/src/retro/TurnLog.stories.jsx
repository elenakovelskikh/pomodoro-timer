import { Live } from "../stories/Live";
import { LogToggle } from "../components/LogToggle";
import { TurnLog } from "../components/TurnLog";

// at: when the turn started, minutes after 12:00
const turn = (role, limit) => (at, seconds) => {
  const start = new Date(2026, 0, 1, 12, at);
  return { role, seconds, limit, start, end: new Date(start.getTime() + seconds * 1000) };
};
const speaker = turn("speaker", 300);
const commentator = turn("commentator", 120);
const sample = [
  { round: 1, turns: [speaker(0, 300), commentator(5, 223), commentator(9, 118)] },
  { round: 2, turns: [speaker(31, 330), commentator(37, 95)] },
];

export default {
  title: "Retro/TurnLog",
  parameters: { docs: { description: { component: "Retro page log, centered under both timers: finished speaker and commentator turns grouped by the meeting round they happened in, with the time each one started and ended." } } },
  component: TurnLog,
  tags: ["autodocs"],
  argTypes: {
    log: { control: "object", description: "Meeting round number and the turns in it: role, seconds taken, limit in seconds, start and end", table: { type: { summary: '{ round: number, turns: { role: "speaker" | "commentator", seconds: number, limit: number, start: Date, end: Date }[] }[]' } } },
    open: { control: "boolean", description: "Log is open (preview only)", table: { category: "Story" } },
  },
  // the "N rounds" toggle plus the log it opens, as on the page
  render: ({ open, ...args }) => (
    <Live value={open}>
      {(isOpen, setOpen) => (
        <div className="flex flex-col items-center gap-1">
          <LogToggle count={args.log.length} noun={args.log.length === 1 ? "round" : "rounds"} open={isOpen}
            onClick={() => args.log.length > 0 && setOpen(!isOpen)} />
          {isOpen && args.log.length > 0 && <TurnLog {...args} />}
        </div>
      )}
    </Live>
  ),
  args: { log: sample, open: true },
};

export const Open = {};
export const Closed = { args: { open: false } };
export const Empty = { args: { log: [], open: false } };
