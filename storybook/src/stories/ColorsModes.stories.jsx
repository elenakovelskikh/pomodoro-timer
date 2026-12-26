import React from "react";
import { MODES } from "../tokens";
import { Page, primitiveName, PAGE_PARAMETERS } from "./foundations";

// The mode label and the progress arc have a color per theme, so they are on the
// Tokens page (text-mode-*, stroke-ring-*). The roles here are the same in both themes, filled from the
// mode's own hue: step 600 for the accent, 700 for its hover and the button shadows,
// 900 for the shadow at the tip of the ring.
const ROLES = [
  ["accent", "Start and Resume"],
  ["accentHover", "Start and Resume on hover"],
  ["shadow", "Button shadows"],
  ["ringTip", "Shadow at the tip of the ring"],
];

function Modes() {
  const modes = Object.values(MODES);
  return (
    <Page title="Modes" intro="Each timer mode has its own color family: violet, blue or teal. The roles and steps are the same in every mode; switching modes swaps the family.">
      {/* Phones: three columns, each role as a header row above its swatches, swatch above its
          name. Wider: the role in its own first column, swatch beside its name. */}
      <div className="grid grid-cols-3 sm:grid-cols-[minmax(8rem,1fr)_repeat(3,minmax(0,1fr))] gap-x-4 gap-y-3 sm:gap-y-5 sm:items-center">
        <div className="hidden sm:block" />
        {modes.map((m) => (
          <div key={m.label} className="type-mode-label uppercase" style={{ color: m.text }}>{m.label}</div>
        ))}
        {ROLES.flatMap(([role, note]) => [
          <div key={role} className="col-span-3 sm:col-span-1 mt-3 sm:mt-0">
            <div className="type-control text-primary font-mono">{role}</div>
            <div className="type-caption text-secondary">{note}</div>
          </div>,
          ...modes.map((m) => (
            <div key={role + m.label} className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
              <div className="w-12 h-12 shrink-0 rounded-xl border border-subtle" style={{ background: m[role] }} />
              <div className="type-body min-w-0">
                <div className="type-control text-primary">{primitiveName(m[role])}</div>
                <div className="font-mono text-secondary">{m[role]}</div>
              </div>
            </div>
          )),
        ])}
      </div>
    </Page>
  );
}

export default { title: "Foundations/Colors/Modes", component: Modes, tags: ["autodocs", "!dev"], parameters: PAGE_PARAMETERS };
export const Default = { name: "Modes" };
