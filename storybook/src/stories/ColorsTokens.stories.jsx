import React from "react";
import { THEME, THEMES } from "../tokens";
import { Swatch, Section, Page, primitiveName, PAGE_PARAMETERS } from "./foundations";

// The page is built from design-tokens.js, so every token shows up here by itself. What it's for
// and where it's listed come from DESCRIPTIONS below: [subgroup, description]. A token without an
// entry still appears, under "Not described yet", until it gets one. Hover tokens (name ending in
// -hover) sit next to their default instead of having their own row.
const DESCRIPTIONS = {
  "text-primary": ["Content", "Main text"],
  "text-secondary": ["Content", "Secondary text, footer"],
  "text-label": ["Content", "Control labels"],
  "text-mode": ["Content", "Mode label, in the current mode's color"],
  "text-mode-focus": ["Content", "Mode label in Focus"],
  "text-mode-break": ["Content", "Mode label in Break"],
  "text-mode-long-break": ["Content", "Mode label in Long break"],
  "text-tile-focus": ["Minimised Activity", "Mode label in Focus"],
  "text-tile-break": ["Minimised Activity", "Mode label in Break"],
  "text-tile-long-break": ["Minimised Activity", "Mode label in Long break"],
  "text-tile-caption": ["Minimised Activity", "Round number, status, alerts-off icon"],
  "text-button-primary": ["Clickable elements", "Primary button, Start and Resume"],
  "text-button-secondary": ["Clickable elements", "Secondary buttons"],
  "text-button-tertiary": ["Clickable elements", "Tertiary buttons and radio options"],
  "text-radio-selected": ["Clickable elements", "Selected radio option"],
  "text-notice": ["Notices", "Sync notice and toast"],
  "bg-page": ["General", "Page, cards and tooltips"],
  "bg-overlay": ["General", "Behind popups"],
  "bg-tile-focus": ["Minimised Activity", "Tile in Focus"],
  "bg-tile-break": ["Minimised Activity", "Tile in Break"],
  "bg-tile-long-break": ["Minimised Activity", "Tile in Long break"],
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
  "stroke-ring-arc-focus": ["Progress arc", "Focus"],
  "stroke-ring-arc-break": ["Progress arc", "Break"],
  "stroke-ring-arc-long-break": ["Progress arc", "Long break"],
  "stroke-tile-track": ["Minimised Activity", "Ring track"],
  "stroke-tile-arc-focus": ["Minimised Activity", "Progress arc in Focus"],
  "stroke-tile-arc-break": ["Minimised Activity", "Progress arc in Break"],
  "stroke-tile-arc-long-break": ["Minimised Activity", "Progress arc in Long break"],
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
      // the value in each theme (mode tokens have none: they take the current mode's color)
      const themed = (n) => (THEMES.light[key]?.[n] !== undefined ? { light: THEMES.light[key][n], dark: THEMES.dark[key][n] } : null);
      subgroup.rows.push([[token, value, note, themed(name)], hoverValue !== undefined ? [`${token}-hover`, hoverValue, "On hover", themed(`${name}-hover`)] : null].filter(Boolean));
    });
    // keep the order of DESCRIPTIONS (rows and subgroups); undescribed tokens go last
    const rank = (token) => { const i = ORDER.indexOf(token); return i < 0 ? ORDER.length : i; };
    group.subgroups.forEach((sg) => sg.rows.sort((a, b) => rank(a[0][0]) - rank(b[0][0])));
    group.subgroups.sort((a, b) => rank(a.rows[0][0][0]) - rank(b.rows[0][0][0]));
  });
  return groups.filter((g) => g.subgroups.length);
}
const groups = buildGroups();

const one = (value) => (primitiveName(value) ? `${primitiveName(value)} · ${value}` : value);
const ref = (value, themed) =>
  value === "var(--mode-text, var(--mode-accent))" ? "→ text-mode-* of the current mode"
  : value === "var(--mode-accent)" ? "→ accent of the current mode"
  : value === "var(--mode-accent-hover)" ? "→ accentHover of the current mode"
  : themed ? `light → ${one(themed.light)}\ndark → ${one(themed.dark)}` : one(value);

// Phones: one column, each hover state right under its default. Wider: default | hover.
const Rows = ({ rows }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-4">
    {rows.flatMap((row, i) => [
      <Swatch key={`${i}a`} name={row[0][0]} value={row[0][1]} sub={ref(row[0][1], row[0][3])} note={row[0][2]} themed={row[0][3]} />,
      row[1] ? <Swatch key={`${i}b`} name={row[1][0]} value={row[1][1]} sub={ref(row[1][1], row[1][3])} note={row[1][2]} themed={row[1][3]} /> : <div key={`${i}b`} className="hidden sm:block" />,
    ])}
  </div>
);

function Tokens() {
  return (
    <Page title="Tokens" intro="What each color is for. Each token is a class with a value from the palette in the light theme and another in the dark one (the dark theme is a draft); mode tokens take the color of the current mode in both (see Modes). Each swatch shows both: light on the left, dark on the right.">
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
