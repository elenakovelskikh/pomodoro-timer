import React from "react";
import { CopyLinkButton } from "../components/CopyLinkButton";
import { Toast } from "../components/Toast";

export default {
  title: "Components/CopyLinkButton",
  component: CopyLinkButton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Only in the timer Activity, in the footer before Privacy Policy. A press copies the address of the Activity's page in Discord's app directory (not in Storybook), where people can launch it or add it, and shows a toast. It isn't an invitation to the current room. On screens narrower than 480px the two links stand one above the other, without the dot.",
      },
    },
  },
  argTypes: {
    onClick: { control: false, description: "Copies the link", table: { type: { summary: "() => void" } } },
  },
};

export const Default = {};

export const InTheFooter = {
  name: "In the footer",
  render: () => (
    <footer className="w-full flex items-center justify-center gap-x-2 gap-y-1 max-[480px]:flex-col py-[0.6875rem] type-caption text-secondary">
      <CopyLinkButton />
      <span aria-hidden="true" className="max-[480px]:hidden">·</span>
      <a href="#privacy" onClick={(e) => e.preventDefault()} className="inline-flex items-center min-h-6 hover:text-label underline">Privacy Policy</a>
    </footer>
  ),
};

export const Copied = { render: () => <Toast inline text="Link copied" /> };
export const Failed = { name: "Couldn't copy", render: () => <Toast inline text="Couldn't copy the link" /> };
