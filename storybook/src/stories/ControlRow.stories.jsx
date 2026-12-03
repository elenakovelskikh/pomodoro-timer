import { Live } from "./Live";
import { ControlRow } from "../components/ControlRow";
import { modeArg } from "./argHelpers";

const fn = (description) => ({ description, table: { type: { summary: "() => void" } } });

export default {
  title: "Components/ControlRow",
  parameters: { docs: { description: { component: "Reset, Play/Pause and Skip under the timer, each with a tooltip (Reset round / Skip round, or … break in a break). Click the middle button to switch between Pause and Resume; Reset's arrow turns once on a press." } } },
  component: ControlRow,
  tags: ["autodocs"],
  // clicking the middle button switches Pause <-> Resume, like in the app
  render: (args) => (
    <Live value={args.buttonLabel}>
      {(buttonLabel, setButtonLabel) => (
        <ControlRow
          {...args}
          buttonLabel={buttonLabel}
          onPlayPause={() => {
            args.onPlayPause?.();
            setButtonLabel(buttonLabel === "Pause" ? "Resume" : "Pause");
          }}
        />
      )}
    </Live>
  ),
  argTypes: {
    mode: modeArg,
    buttonLabel: { control: "radio", options: ["Pause", "Resume", "Start"], description: "State of the middle button", table: { type: { summary: '"Pause" | "Resume" | "Start"' } } },
    disabled: { control: "boolean", description: "Disables all three buttons", table: { type: { summary: "boolean" } } },
    // the retro speaker timer's Stop button is documented in the Retro Storybook
    endButton: { table: { disable: true } },
    stopDisabled: { table: { disable: true } },
    onStop: { table: { disable: true } },
    onReset: { action: "reset", ...fn("Restart the round") },
    onPlayPause: { action: "playPause", ...fn("Start, pause or resume") },
    onSkip: { action: "skip", ...fn("Skip to the next round") },
  },
  args: { mode: "focus", buttonLabel: "Pause", disabled: false },
};

export const Running = {};
export const Paused = { args: { buttonLabel: "Resume" } };
export const NotStarted = { args: { buttonLabel: "Start" } };
export const Disabled = { args: { disabled: true } };
