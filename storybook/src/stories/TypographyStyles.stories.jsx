import React from "react";
import { TYPE } from "../tokens";
import { Page, PAGE_PARAMETERS } from "./foundations";

// The list is built from TYPE in design-tokens.js, so every text style shows up here by itself.
// Samples are styled straight from TYPE (not through the type-* classes, which Tailwind only
// generates for class names it finds written out in the source); all share one color, since color
// is set separately from the text style. SAMPLES gives each style its sample text (and extra
// classes, like uppercase for the mode label); a style without one gets a placeholder until it does.
const SAMPLES = {
  display: ["24:59"],
  heading: ["Add more rounds"],
  "mode-label": ["Focus", "uppercase"],
  button: ["Add 4 rounds"],
  control: ["Number of rounds"],
  body: ["Start once: 25-minute focus rounds and 5-minute breaks switch automatically."],
  caption: ["focus  10:00 – 10:25"],
};
// not text styles, so not listed: emoji is the size of the emoji used as icons
const NOT_TEXT = new Set(["emoji"]);
const NO_SAMPLE = "No sample yet: add one to SAMPLES in TypographyStyles.stories.jsx";
const ORDER = Object.keys(SAMPLES);
const rank = (key) => { const i = ORDER.indexOf(key); return i < 0 ? ORDER.length : i; };
const styles = Object.keys(TYPE)
  .filter((key) => !NOT_TEXT.has(key))
  .sort((a, b) => rank(a) - rank(b))
  .map((key) => [key, ...(SAMPLES[key] ?? [NO_SAMPLE])]);

const WEIGHT_NAMES = { 400: "Regular", 500: "Medium", 700: "Bold" };
const spec = (key) => {
  const s = TYPE[key];
  const size = parseFloat(s.fontSize) * 16;
  return [`${size} / ${s.lineHeight.endsWith("rem") ? parseFloat(s.lineHeight) * 16 : size * parseFloat(s.lineHeight)}`, WEIGHT_NAMES[s.fontWeight], s.letterSpacing && `+${s.letterSpacing}`].filter(Boolean).join(" · ");
};

function TextStyles() {
  return (
    <Page title="Text styles" intro="Size, line height and weight in one class; color is set separately. Values are in px; in code they are rem.">
      <div className="flex flex-col">
        {styles.map(([key, sample, extra = ""]) => (
          <div key={key} className="grid grid-cols-1 sm:grid-cols-[13rem_1fr] items-baseline gap-2 sm:gap-6 border-b border-subtle py-4">
            <div>
              <div className="type-control text-primary">type-{key}</div>
              <div className="type-caption text-secondary font-mono">{spec(key)}</div>
            </div>
            <div className={`${extra} text-primary`} style={TYPE[key]}>{sample}</div>
          </div>
        ))}
      </div>
    </Page>
  );
}

export default { title: "Foundations/Typography/Text styles", component: TextStyles, tags: ["autodocs", "!dev"], parameters: PAGE_PARAMETERS };
export const Default = { name: "Text styles" };
