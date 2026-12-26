import { TimerRing } from "../components/TimerRing";
import { modeArg } from "./argHelpers";

export default {
  title: "Components/TimerRing",
  parameters: { docs: { description: { component: "Time left in the round: a countdown inside a ring whose arc shrinks as time passes." } } },
  component: TimerRing,
  tags: ["autodocs"],
  argTypes: {
    mode: modeArg,
    progress: { control: { type: "range", min: 0, max: 1, step: 0.01 }, description: "How much of the round has passed, 0–1", table: { type: { summary: "number" } } },
    secondsLeft: { control: { type: "number", min: 0 }, description: "Time left, in seconds", table: { type: { summary: "number" } } },
    round: { control: { type: "number", min: 1 }, description: "Round number (Focus only)", table: { type: { summary: "number" } } },
    isTransitioning: { control: "boolean", description: "Between rounds: shows the completion message", table: { type: { summary: "boolean" } } },
    tipShadow: { control: { type: "range", min: 0, max: 0.8, step: 0.05 }, description: "Darkness of the shadow at the moving end of the arc, at its center (0.4 in the app)", table: { type: { summary: "number" }, defaultValue: { summary: "0.4" } } },
  },
  args: { mode: "focus", progress: 0.35, secondsLeft: 975, round: 1, isTransitioning: false, tipShadow: 0.4 },
};

export const Running = {};
export const JustStarted = { args: { progress: 0, secondsLeft: 1500 } };
export const Transitioning = { args: { progress: 1, secondsLeft: 0, isTransitioning: true } };

// The shadow at the moving end, side by side: the earlier value and the darker options. Under each
// ring a 4x close-up of the end (progress 0.25 puts it at the ring's left edge).
const SHADOW_OPTIONS = [
  { value: 0.25, label: "0.25 · before" },
  { value: 0.4, label: "0.4 · now" },
  { value: 0.55, label: "0.55 · darker" },
];
export const TipShadow = {
  name: "Tip shadow options",
  args: { progress: 0.25, secondsLeft: 1125 },
  parameters: { controls: { exclude: ["tipShadow"] }, docs: { description: { story: "The soft shadow at the moving end of the arc, in three strengths. Pick one; the app uses 0.4 now." } } },
  render: (args) => (
    <div className="flex flex-wrap gap-8">
      {SHADOW_OPTIONS.map((o) => (
        <div key={o.value} className="flex flex-col items-center gap-3">
          <TimerRing {...args} tipShadow={o.value} />
          <div className="w-72 h-40 overflow-hidden rounded-xl border border-subtle relative">
            {/* the ring scaled 4x around the moving end, which sits at (7%, 50%) of the ring */}
            <div className="absolute" style={{ left: "50%", top: "50%", transform: "translate(-7%, -50%) scale(4)", transformOrigin: "7% 50%" }}>
              <TimerRing {...args} tipShadow={o.value} />
            </div>
          </div>
          <div className="type-caption text-secondary">{o.label}</div>
        </div>
      ))}
    </div>
  ),
};
