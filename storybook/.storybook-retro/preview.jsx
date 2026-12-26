import preview from "../.storybook/preview.jsx";

// The Theme switch comes from the main config; in the app the Retro pages follow the device.
export default {
  ...preview,
  parameters: {
    ...preview.parameters,
    options: { storySort: { order: ["Retro", ["SpeakerRing", "PresetPills", "TurnLog", "TimerRing", "ControlRow"]] } },
  },
};
