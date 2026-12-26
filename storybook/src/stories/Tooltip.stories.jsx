import { Tooltip } from "../components/Tooltip";
import { RotateCcwIcon } from "../components/Icons";

export default {
  title: "Components/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Names what an icon-only button does (Reset, Play/Pause, Skip, the rounds stepper, the Settings gear). White with a faint hairline (border-faint) and a soft shadow, type-caption. Appears on hover after 0.3 s (only on devices that can hover) and at once on keyboard focus, and fades out 0.5 s after the pointer leaves; it stays while the pointer is on the tooltip itself, so its text can be selected; after a press that changes the button's action, it hides and comes back with the new text ~0.4 s later, once the press animation is over. Screen readers get the button's own name instead.",
      },
    },
  },
  argTypes: {
    text: { control: "text", description: "What the button does", table: { type: { summary: "string" } } },
    side: { control: "inline-radio", options: ["top", "bottom-end"], description: "Above and centered, or below and right-aligned (the corner Settings gear)", table: { type: { summary: '"top" | "bottom-end"' }, defaultValue: { summary: '"top"' } } },
    open: { control: "boolean", description: "Always shown (preview only)", table: { type: { summary: "boolean" } } },
    children: { control: false, description: "The icon-only button", table: { type: { summary: "ReactNode" } } },
    className: { control: false, description: "Positions the wrapper, e.g. absolute top-3 right-3", table: { type: { summary: "string" } } },
    inert: { control: false, description: "Off while a popup covers the page", table: { type: { summary: "boolean" } } },
  },
  args: { text: "Reset round", side: "top", open: true },
  decorators: [(Story) => <div className="pt-12 pb-12 px-24 flex justify-center"><Story /></div>],
  render: (args) => (
    <Tooltip {...args}>
      <button type="button" aria-label={args.text} className="flex items-center justify-center rounded-full h-11 w-11 bg-button-secondary text-button-secondary hover:bg-button-secondary-hover hover:text-button-secondary-hover">
        <RotateCcwIcon size={20} />
      </button>
    </Tooltip>
  ),
};

export const Top = { parameters: { docs: { description: { story: "Over the buttons under the timer and the stepper." } } } };
export const BottomEnd = { name: "Bottom end", args: { text: "Settings", side: "bottom-end" }, parameters: { docs: { description: { story: "Under the Settings gear in the page's top right corner." } } } };
export const OnHover = { name: "On hover", args: { open: false }, parameters: { docs: { description: { story: "Hover the button, or Tab to it." } } } };
