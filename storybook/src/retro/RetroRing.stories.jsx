import { RetroRing } from "../components/RetroRing";

export default {
  title: "Retro/RetroRing",
  parameters: { docs: { description: { component: "The ring of both retro timers: the meeting timer (Meeting 25 min, Break 5 min) and the speaker timer (Speaker 5 min, Commentator 2 min)." } } },
  component: RetroRing,
  tags: ["autodocs"],
  argTypes: {
    mode: { control: "inline-radio", options: ["meeting", "break", "speaker", "commentator"], description: "What is being timed; sets the time limit, color and emoji", table: { type: { summary: '"meeting" | "break" | "speaker" | "commentator"' } } },
    secondsLeft: { control: { type: "number", min: -600, max: 1500 }, description: "Time left, in seconds; below zero is over time (speaker timer)", table: { type: { summary: "number" } } },
    round: { control: { type: "number", min: 1 }, description: "Meeting round number (Meeting only)", table: { type: { summary: "number" } } },
    ended: { control: "boolean", description: "The moment of zero, while the sound plays: pulses with \"Time's up\" or \"Break complete\". A meeting round ends silently, so it has no such moment", table: { type: { summary: "boolean" } } },
    stroke: { control: { type: "range", min: 4, max: 30, step: 1 }, description: "Line thickness, in units of the ring's 280-unit drawing; the small ring on the tile needs a thicker one", table: { type: { summary: "number" }, defaultValue: { summary: "10" } } },
    children: { control: false, description: "Shown inside instead of the emoji, time and caption", table: { type: { summary: "ReactNode" } } },
  },
  args: { mode: "meeting", secondsLeft: 975, round: 1, ended: false, stroke: 10 },
};

export const Meeting = {};
export const MeetingFinished = { name: "Meeting at 00:00", args: { secondsLeft: 0 }, parameters: { docs: { description: { story: "A meeting round ends silently and waits here until the break is started." } } } };
export const Break = { args: { mode: "break", secondsLeft: 180 } };
export const BreakComplete = { name: "Break complete", args: { mode: "break", secondsLeft: 0, ended: true } };
export const Speaker = { args: { mode: "speaker", secondsLeft: 185 } };
export const Commentator = { args: { mode: "commentator", secondsLeft: 48 } };
export const TimeUp = { name: "Time's up", args: { mode: "speaker", secondsLeft: 0, ended: true } };
export const OverTime = { name: "Over time", args: { mode: "speaker", secondsLeft: -75 } };
