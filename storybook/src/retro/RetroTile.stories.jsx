import { RetroTile } from "../components/RetroTile";

const seconds = (description, min, max) => ({ control: { type: "number", min, max }, description, table: { type: { summary: "number" } } });

export default {
  title: "Retro/RetroTile",
  parameters: { docs: { description: { component: "Discord Activity only. The minimised Activity next to the participants' video: the speaker timer with a small meeting ring in the corner. Once a break is started, the whole tile is the break timer." } } },
  component: RetroTile,
  tags: ["autodocs"],
  argTypes: {
    width: { control: { type: "range", min: 100, max: 400, step: 10 }, description: "Tile width in px (set by Discord)", table: { type: { summary: "number" } } },
    height: { control: { type: "range", min: 100, max: 400, step: 10 }, description: "Tile height in px (set by Discord)", table: { type: { summary: "number" } } },
    role: { control: "inline-radio", options: ["speaker", "commentator"], description: "Who the speaker timer is for", table: { type: { summary: '"speaker" | "commentator"' } } },
    speakerSecondsLeft: seconds("Speaker timer: time left, in seconds; below zero is over time", -600, 300),
    timeUp: { control: "boolean", description: "The moment the speaker's time runs out: pulses with \"Time's up\"", table: { type: { summary: "boolean" } } },
    meetingMode: { control: "inline-radio", options: ["meeting", "break"], description: "Meeting round or its break", table: { type: { summary: '"meeting" | "break"' } } },
    meetingSecondsLeft: seconds("Meeting timer: time left, in seconds", 0, 1500),
    breakStarted: { control: "boolean", description: "The break has been started (Break only): it takes the whole tile", table: { type: { summary: "boolean" } } },
    breakComplete: { control: "boolean", description: "The moment the break ends: pulses with \"Break complete\"", table: { type: { summary: "boolean" } } },
    alertsOff: { control: "boolean", description: "This participant muted the sound alerts: struck-through speaker in the corner", table: { type: { summary: "boolean" } } },
  },
  args: { width: 240, height: 240, role: "speaker", speakerSecondsLeft: 185, timeUp: false, meetingMode: "meeting", meetingSecondsLeft: 975, breakStarted: false, breakComplete: false, alertsOff: false },
  decorators: [(Story) => <div className="border border-subtle rounded-xl overflow-hidden"><Story /></div>],
};

export const Speaker = {};
export const Commentator = { args: { role: "commentator", speakerSecondsLeft: 48 } };
export const OverTime = { name: "Over time", args: { speakerSecondsLeft: -75 } };
export const BreakLinedUp = { name: "Break lined up", args: { meetingMode: "break", meetingSecondsLeft: 300 }, parameters: { docs: { description: { story: "The break is next but not started yet: it stays the small ring." } } } };
export const Break = { args: { meetingMode: "break", meetingSecondsLeft: 180, breakStarted: true } };
export const BreakComplete = { name: "Break complete", args: { meetingMode: "break", meetingSecondsLeft: 0, breakStarted: true, breakComplete: true } };
export const Small = { args: { width: 150, height: 150 }, parameters: { docs: { description: { story: "On a phone: everything is scaled down together." } } } };
export const Wide = { args: { width: 320, height: 180 }, parameters: { docs: { description: { story: "Laid out like a square tile, in the middle." } } } };
export const AlertsOff = { name: "Alerts off", args: { alertsOff: true }, parameters: { docs: { description: { story: "Only this participant's tile shows it; sound on shows nothing." } } } };
