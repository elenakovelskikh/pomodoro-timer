import { useEffect, useState } from "react";
import { DocsContainer } from "@storybook/addon-docs/blocks";
import { GLOBALS_UPDATED } from "storybook/internal/core-events";
import { create, themes } from "storybook/theming";
import "../src/index.css";
import { ALL_MODES, THEMES } from "../src/tokens";

// Docs pages in the dark theme: Storybook's own docs styling (page, headings, tables, code) goes
// dark too, on the app's dark page color, so the text drawn with our tokens stays readable.
const DARK = THEMES.dark;
const darkDocs = create({
  base: "dark",
  appBg: DARK.backgroundColor.page,
  appContentBg: DARK.backgroundColor.page,
  appPreviewBg: DARK.backgroundColor.page,
  appBorderColor: DARK.borderColor.subtle,
  textColor: DARK.textColor.primary,
  textMutedColor: DARK.textColor.secondary,
  barBg: DARK.backgroundColor["button-secondary"],
});
const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
};

// Follows the toolbar's theme while the docs page is open
function ThemedDocsContainer(props) {
  const { context } = props;
  const [theme, setThemeState] = useState(() => context.store?.userGlobals?.globals?.theme ?? "light");
  useEffect(() => {
    const onGlobals = ({ globals }) => setThemeState(globals?.theme ?? "light");
    context.channel.on(GLOBALS_UPDATED, onGlobals);
    return () => context.channel.off(GLOBALS_UPDATED, onGlobals);
  }, [context.channel]);
  setTheme(theme);
  return <DocsContainer {...props} theme={theme === "dark" ? darkDocs : themes.light} />;
}

export default {
  // Mode-dependent components have a `mode` control; like the app's screen root, the decorator
  // turns it into --mode-accent / --mode-accent-hover for everything inside the story.
  // Theme: the toolbar's Light / Dark switch sets data-theme on the page, as Settings does in the
  // app; every token follows (see design-tokens.js).
  globalTypes: {
    theme: {
      description: "Light or dark theme",
      toolbar: { title: "Theme", icon: "mirror", items: [{ value: "light", title: "Light" }, { value: "dark", title: "Dark" }], dynamicTitle: true },
    },
  },
  decorators: [
    (Story, { args, globals }) => {
      setTheme(globals.theme);
      const m = ALL_MODES[args.mode ?? "focus"];
      return (
        <div style={{ "--mode-text": m.text, "--mode-accent": m.accent, "--mode-accent-hover": m.accentHover }}>
          <Story />
        </div>
      );
    },
  ],
  initialGlobals: { theme: "light" },
  parameters: {
    layout: "centered",
    // the page color comes from the theme (bg-page on the page itself), not from a backgrounds setting
    backgrounds: { disable: true },
    docs: { container: ThemedDocsContainer },
    options: {
      // Foundations first, in reading order (raw values before what they are used for);
      // Components alphabetically. Storybook requires this to be written inline.
      storySort: {
        order: [
          "Foundations", ["Colors", ["Palette", "Tokens", "Modes"], "Typography", ["Primitives", "Text styles"]],
          "Components", ["Button", "CompactTile", "ControlRow", "CopyLinkButton", "IconButton", "Log", "MyFocus", "Popup", "RadioGroup", "RoundsStepper", "Settings", "SoundToggle", "Switch", "SyncNotice", "TimerRing", "Toast", "Tooltip", "VolumeSlider"],
        ],
      },
    },
  },
};
