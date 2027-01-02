import { useState } from "react";
import { GoalPopup, MyFocus } from "../components/MyFocus";
import { Popup } from "../components/Popup";

// Saturday, January 2, and the two weeks before it: [days ago, minutes of each round]
const NOW = new Date(2027, 0, 2, 12, 5).getTime();
const DAYS = [[12, [25]], [10, [25, 25, 25, 25]], [9, [25, 25, 25]], [8, [25]], [7, [25, 25]], [5, [25, 25]], [4, [25, 25, 25, 25, 25]], [3, [20, 25]], [2, [25, 25, 25, 25]], [0, [25, 23]]];
const ROUNDS = DAYS.flatMap(([ago, minutes]) => minutes.map((m, i) => ({ id: new Date(2027, 0, 2 - ago, 10, i * 30).getTime(), sec: m * 60 })));

export default {
  title: "Components/MyFocus",
  component: MyFocus,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Timer Activity: how much this person has focused themselves, opened by the text button under the round count. Personal: kept on this device, never shared with the room, and a beta. Any round they were in counts, with its exact minutes. The daily goal and the question before deleting open in their own popups on top. In the app dates follow the chosen language.",
      },
    },
  },
  argTypes: {
    goal: { control: "object", description: "Daily goal, or null", table: { type: { summary: '{ unit: "rounds" | "minutes", value: number } | null' } } },
    rounds: { control: false, description: "Rounds, oldest first: when each started and the seconds of focus", table: { type: { summary: "{ id: number, sec: number }[]" } } },
    runningId: { control: false, description: "The round going on now: its minutes count, the round itself not yet", table: { type: { summary: "number" } } },
    now: { control: false, description: "Current time", table: { type: { summary: "number" } } },
    onGoal: { control: false, description: "Set or change the goal", table: { type: { summary: "() => void" } } },
    onDelete: { control: false, description: "Delete all my data", table: { type: { summary: "() => void" } } },
    onClose: { control: false, description: "Close", table: { type: { summary: "() => void" } } },
  },
  args: { rounds: ROUNDS, goal: { unit: "rounds", value: 4 }, now: NOW },
  render: (args) => <div className="w-[26rem] max-w-full"><MyFocus {...args} /></div>,
};

export const WithGoal = {};
export const NoGoal = { args: { goal: null } };
export const Empty = { args: { rounds: [], goal: null } };
export const DailyGoal = {
  name: "Daily goal popup",
  render: () => {
    const [goal] = useState({ unit: "rounds", value: 4 });
    return <GoalPopup inline goal={goal} />;
  },
};
export const DeleteAll = {
  name: "Delete popup",
  render: () => (
    <Popup
      inline buttons="confirm" title="Delete all my data" primaryLabel="Cancel" secondaryLabel="Yes, delete"
      description="Are you sure you want to delete all your rounds and your daily goal from this device? This can't be undone."
    />
  ),
};
