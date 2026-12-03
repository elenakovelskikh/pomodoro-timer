import React from "react";
import { THEME } from "../tokens";
import { Swatch, Section, Page, primitiveName, PAGE_PARAMETERS } from "./foundations";

// The page is built from design-tokens.js, so every token shows up here by itself. What it's for
// and where it's listed come from DESCRIPTIONS below: [subgroup, description]. A token without an
// entry still appears, under "Not described yet", until it gets one. Hover tokens (name ending in
// -hover) sit next to their default instead of having their own row.
const DESCRIPTIONS = {
  "text-primary": ["Content", "Main text"],
  "text-secondary": ["Content", "Secondary text"],
  "text-muted": ["Content", "Least important text"],
  "text-label": ["Content", "Control labels"],
  "text-mode": ["Content", "Mode label"],
  "text-button-primary": ["Clickable elements", "Primary button, Start and Resume"],
  "text-button-secondary": ["Clickable elements", "Secondary buttons"],
  "text-button-tertiary": ["Clickable elements", "Tertiary buttons and radio options"],
  "text-radio-selected": ["Clickable elements", "Selected radio option"],
  "text-notice": ["Notices", "Sync notice and toast"],
  "bg-page": ["General", "Page, cards and tooltips"],
  "bg-overlay": ["General", "Behind popups"],
  "bg-button-primary": ["Buttons", "Primary button"],
  "bg-button-mode": ["Buttons", "Start and Resume"],
  "bg-button-secondary": ["Buttons", "Secondary buttons"],
  "bg-radio-selected": ["Buttons", "Selected radio option"],
  "bg-notice": ["Notices", "Sync notice and toast"],
  "border-subtle": ["", "Cards and control outlines"],
  "border-faint": ["", "Tooltip hairline"],
  "ring-radio": ["", "Radio option"],
  "ring-radio-selected": ["", "Selected radio option"],
  "stroke-ring-track": ["", "Timer ring track"],
};

// THEME keys → class prefix and section. Tailwind's own keys that hold no tokens are skipped.
const KINDS = [
  ["textColor", "text", "Text"],
  ["backgroundColor", "bg", "Backgrounds"],
  ["borderColor", "border", "Borders and outlines"],
  ["ringColor", "ring", "Borders and outlines"],
  ["stroke", "stroke", "Strokes"],
];
const SKIPPED = new Set(["colors", "fontSize"]);
const UNDESCRIBED = "Not described yet";
const ORDER = Object.keys(DESCRIPTIONS);

function buildGroups() {
  const kinds = [...KINDS];
  // a THEME key with values that isn't in KINDS yet still gets listed, under its own name
  Object.entries(THEME).forEach(([key, values]) => {
    if (!SKIPPED.has(key) && !kinds.some(([k]) => k === key) && values && Object.keys(values).length) kinds.push([key, key, key]);
  });
  const groups = [];
  kinds.forEach(([key, prefix, title]) => {
    const values = THEME[key] ?? {};
    let group = groups.find((g) => g.title === title);
    if (!group) groups.push((group = { title, subgroups: [] }));
    Object.entries(values).forEach(([name, value]) => {
      const token = `${prefix}-${name}`;
      if (name.endsWith("-hover") && values[name.slice(0, -"-hover".length)] !== undefined) return; // shown next to its default
      const [sub, note] = DESCRIPTIONS[token] ?? [UNDESCRIBED, "Add a description in ColorsTokens.stories.jsx"];
      let subgroup = group.subgroups.find((sg) => sg.title === sub);
      if (!subgroup) group.subgroups.push((subgroup = { title: sub, rows: [] }));
      const hoverValue = values[`${name}-hover`];
      subgroup.rows.push([[token, value, note], hoverValue !== undefined ? [`${token}-hover`, hoverValue, "On hover"] : null].filter(Boolean));
    });
    // keep the order of DESCRIPTIONS (rows and subgroups); undescribed tokens go last
    const rank = (token) => { const i = ORDER.indexOf(token); return i < 0 ? ORDER.length : i; };
    group.subgroups.forEach((sg) => sg.rows.sort((a, b) => rank(a[0][0]) - rank(b[0][0])));
    group.subgroups.sort((a, b) => rank(a.rows[0][0][0]) - rank(b.rows[0][0][0]));
  });
  return groups.filter((g) => g.subgroups.length);
}
const groups = buildGroups();

const ref = (value) =>
  value === "var(--mode-accent)" ? "→ accent of the current mode"
  : value === "var(--mode-accent-hover)" ? "→ accentHover of the current mode"
  : primitiveName(value) ? `→ ${primitiveName(value)} · ${value}` : value;

// Phones: one column, each hover state right under its default. Wider: default | hover.
const Rows = ({ rows }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-4">
    {rows.flatMap((row, i) => [
      <Swatch key={`${i}a`} name={row[0][0]} value={row[0][1]} sub={ref(row[0][1])} note={row[0][2]} />,
      row[1] ? <Swatch key={`${i}b`} name={row[1][0]} value={row[1][1]} sub={ref(row[1][1])} note={row[1][2]} /> : <div key={`${i}b`} className="hidden sm:block" />,
    ])}
  </div>
);

function Tokens() {
  return (
    <Page title="Tokens" intro="What each color is for. Each token is a class whose value comes from the palette; mode tokens take the color of the current mode (see Modes).">
      {groups.map((g) => (
        <Section key={g.title} title={g.title}>
          {g.subgroups.map((sg, i) => (
            <div key={i} className={`flex flex-col gap-3 ${i ? "mt-3" : ""}`}>
              {sg.title && <div className="type-button text-primary">{sg.title}</div>}
              <Rows rows={sg.rows} />
            </div>
          ))}
        </Section>
      ))}
    </Page>
  );
}

export default { title: "Foundations/Colors/Tokens", component: Tokens, tags: ["autodocs", "!dev"], parameters: PAGE_PARAMETERS };
export const Default = { name: "Tokens" };
