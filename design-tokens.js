// Design tokens — the one source for both the site (loaded as a plain <script>, exposes
// window.DESIGN_TOKENS) and Storybook (reads it with require, or imports it for the global).
//
// PALETTE: primitives — raw values named by hue and step. Nothing in the UI should use them directly.
// MODE_COLORS: per-mode semantic colors, also read by the SVG ring and the colored shadows.
// THEMES: semantic colors for the light and the dark theme, under the same names.
// THEME: those tokens plugged into Tailwind as CSS variables, so markup uses class names like
//   text-secondary, bg-button-secondary, ring-radio-selected and they follow the theme.
// TYPE / typePlugin: text styles as type-* classes (type-heading, type-body, ...).
// Tailwind's own color palette and font-size scale are replaced, not extended, so classes
// like text-neutral-500 or text-sm no longer exist and only these tokens can be used.
(function (root) {
  const PALETTE = {
    neutral: {
      0: "#ffffff",
      100: "#f0f0f0",
      200: "#e5e5e5",
      300: "#b8b8b8",
      400: "#8c8c8c",
      500: "#737373",
      600: "#525252",
      700: "#404040",
      800: "#2b2b2b",
      900: "#171717",
    },
    // The same step looks alike in violet, blue and teal: 200, 500, 600 and 700 have the same OKLCH
    // lightness (83, 63, 55, 48) in each hue, and so has 900 (27). 500 is for text on the dark page and 600 for text on the
    // white one, at least 4.5:1 there in every hue.
    violet: { 100: "#f5f3ff", 200: "#d1baf6", 300: "#c4b5fd", 400: "#a78bfa", 500: "#9261ff", 600: "#813bf6", 700: "#6834c6", 900: "#2b1e42" },
    blue: { 200: "#94d0ee", 500: "#0091d5", 600: "#007bb6", 700: "#006593", 900: "#002a40" },
    teal: { 200: "#90d6d4", 500: "#009c99", 600: "#008482", 700: "#006c6b", 900: "#002e2d" },
  };
  const P = PALETTE;
  // a palette color made see-through: for the veil behind popups, which has to show the page,
  // and the ring track on the colored tile, which takes on the tile's color
  const see = (hex, opacity) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ")} / ${opacity})`;

  // text: mode label, colors per theme (mode-* in THEMES below); accent: Start/Resume; accentHover: Start/Resume on hover;
  // arc: progress arc and its cap, per theme (ring-arc-* in THEMES); shadow: the colored button shadows; ringTip: the shadow at the moving end of the arc
  // tileBg, tileText, tileArc: background, mode label and arc of the minimised Activity (tile-* in THEMES)
  const MODE_COLORS = {
    focus: { text: "var(--text-mode-focus)", accent: P.violet[600], accentHover: P.violet[700], arc: "var(--stroke-ring-arc-focus)", tileBg: "var(--bg-tile-focus)", tileText: "var(--text-tile-focus)", tileArc: "var(--stroke-tile-arc-focus)", shadow: P.violet[700], ringTip: P.violet[900] },
    break: { text: "var(--text-mode-break)", accent: P.blue[600], accentHover: P.blue[700], arc: "var(--stroke-ring-arc-break)", tileBg: "var(--bg-tile-break)", tileText: "var(--text-tile-break)", tileArc: "var(--stroke-tile-arc-break)", shadow: P.blue[700], ringTip: P.blue[900] },
    longBreak: { text: "var(--text-mode-long-break)", accent: P.teal[600], accentHover: P.teal[700], arc: "var(--stroke-ring-arc-long-break)", tileBg: "var(--bg-tile-long-break)", tileText: "var(--text-tile-long-break)", tileArc: "var(--stroke-tile-arc-long-break)", shadow: P.teal[700], ringTip: P.teal[900] },
  };

  // Semantic colors, once per theme (same names in both). Tailwind gets them as CSS variables
  // (see THEME), so one class like text-secondary works in either theme: the light values sit on
  // :root, the dark ones on :root[data-theme="dark"]. Only pages that choose a theme set
  // data-theme: the site and the timer Activity from Settings, the Retro pages from the device.
  const THEMES = {
    light: {
      textColor: {
        primary: P.neutral[900],
        label: P.neutral[600],
        secondary: P.neutral[500],
        // tertiary buttons: text-only actions ("Start long break", "Add more rounds", log toggles)
        // and the text of unselected radio pills
        "button-tertiary": P.neutral[500],
        "button-tertiary-hover": P.neutral[600],
        // selected radio pill (unselected pills use the tertiary button colors)
        "radio-selected": P.violet[700],
        // mode label (Focus, Break, Long break)
        "mode-focus": P.violet[600],
        "mode-break": P.blue[600],
        "mode-long-break": P.teal[600],
        // the minimised Activity (a small tile next to the participants): mode label and caption
        "tile-focus": P.violet[600],
        "tile-break": P.blue[600],
        "tile-long-break": P.teal[600],
        "tile-caption": P.neutral[500],
        // text and icons on the colored buttons: popup CTA and the mode-colored Start/Resume
        "button-primary": P.neutral[0],
        // secondary buttons: icons and text on the gray buttons (stepper, Reset, Skip, Pause, Cancel)
        "button-secondary": P.neutral[600],
        "button-secondary-hover": P.neutral[700],
        // the dark status pill ("Reconnecting…", "Not synced") in the Discord Activity
        notice: P.neutral[0],
      },
      backgroundColor: {
        page: P.neutral[0],
        // the minimised Activity
        "tile-focus": P.neutral[0],
        "tile-break": P.neutral[0],
        "tile-long-break": P.neutral[0],
        overlay: see(P.neutral[0], 0.6),
        // primary buttons: the violet popup CTA
        "button-primary": P.violet[600],
        "button-primary-hover": P.violet[700],
        // secondary buttons: the gray ones (stepper, Reset, Skip, Pause, Cancel)
        "button-secondary": P.neutral[100],
        "button-secondary-hover": P.neutral[200],
        "radio-selected": P.violet[100],
        notice: P.neutral[900],
      },
      borderColor: {
        subtle: P.neutral[200],
        // the hairline around a tooltip: just enough to lift a white tooltip off the white page
        faint: P.neutral[100],
      },
      ringColor: { "radio-selected": P.violet[600], radio: P.neutral[200], "radio-hover": P.neutral[400] },
      // SVG strokes
      stroke: {
        "ring-track": P.neutral[100],
        // progress arc in each mode
        "ring-arc-focus": P.violet[200],
        "ring-arc-break": P.blue[200],
        "ring-arc-long-break": P.teal[200],
        "tile-track": P.neutral[100],
        "tile-arc-focus": P.violet[200],
        "tile-arc-break": P.blue[200],
        "tile-arc-long-break": P.teal[200],
      },
    },
    // Draft: the light theme turned over — near-black page, light text, gray steps reversed. The
    // mode colors (MODE_COLORS) stay as they are, except the mode labels and the ring.
    dark: {
      textColor: {
        primary: P.neutral[200],
        label: P.neutral[300],
        secondary: P.neutral[400],
        "button-tertiary": P.neutral[400],
        "button-tertiary-hover": P.neutral[300],
        "radio-selected": P.violet[300],
        "mode-focus": P.violet[500],
        "mode-break": P.blue[500],
        "mode-long-break": P.teal[500],
        "tile-focus": P.violet[200],
        "tile-break": P.blue[200],
        "tile-long-break": P.teal[200],
        "tile-caption": P.neutral[300],
        "button-primary": P.neutral[0],
        "button-secondary": P.neutral[300],
        "button-secondary-hover": P.neutral[100],
        notice: P.neutral[900],
      },
      backgroundColor: {
        page: P.neutral[900],
        // Discord's own background is almost the page color, so on it the tile gets the mode's dark color
        "tile-focus": P.violet[900],
        "tile-break": P.blue[900],
        "tile-long-break": P.teal[900],
        overlay: see(P.neutral[900], 0.6),
        "button-primary": P.violet[600],
        "button-primary-hover": P.violet[700],
        "button-secondary": P.neutral[800],
        "button-secondary-hover": P.neutral[700],
        "radio-selected": P.violet[900],
        notice: P.neutral[100],
      },
      borderColor: { subtle: P.neutral[700], faint: P.neutral[700] },
      ringColor: { "radio-selected": P.violet[400], radio: P.neutral[700], "radio-hover": P.neutral[500] },
      stroke: {
        "ring-track": P.neutral[800],
        "ring-arc-focus": P.violet[700],
        "ring-arc-break": P.blue[700],
        "ring-arc-long-break": P.teal[700],
        "tile-track": see(P.neutral[0], 0.12),
        "tile-arc-focus": P.violet[500],
        "tile-arc-break": P.blue[500],
        "tile-arc-long-break": P.teal[500],
      },
    },
  };

  // THEME key → prefix of its CSS variables (--text-primary, --bg-page, ...)
  const VAR_PREFIX = { textColor: "text", backgroundColor: "bg", borderColor: "border", ringColor: "ring", stroke: "stroke" };
  const themeVars = (theme) =>
    Object.entries(theme).flatMap(([kind, values]) => Object.entries(values).map(([name, value]) => `--${VAR_PREFIX[kind]}-${name}: ${value};`)).join(" ");
  // The CSS that defines the variables; design-tokens.js adds it to the page by itself (below).
  // The veil behind a native <dialog> (Settings) gets the overlay color written out, since
  // ::backdrop doesn't see the page's variables in every browser.
  const THEME_CSS =
    `:root { color-scheme: light; background-color: var(--bg-page); ${themeVars(THEMES.light)} }\n` +
    `:root[data-theme="dark"] { color-scheme: dark; ${themeVars(THEMES.dark)} }\n` +
    `dialog::backdrop { background-color: ${THEMES.light.backgroundColor.overlay}; }\n` +
    `:root[data-theme="dark"] dialog::backdrop { background-color: ${THEMES.dark.backgroundColor.overlay}; }`;

  // What Tailwind is configured with: each semantic color as its CSS variable, plus the mode colors.
  const THEME = {
    colors: { transparent: "transparent", current: "currentColor" },
    // Tailwind's font-size scale is switched off: text sizes only come from the type-* styles below,
    // so text-* classes always mean a color.
    fontSize: {},
  };
  for (const [kind, values] of Object.entries(THEMES.light))
    THEME[kind] = Object.fromEntries(Object.keys(values).map((name) => [name, `var(--${VAR_PREFIX[kind]}-${name})`]));
  // the current mode's color (Focus, Break, Long break), set on the screen's root element
  // (the Retro pages set only --mode-accent and stay with that)
  THEME.textColor.mode = "var(--mode-text, var(--mode-accent))";
  // Start/Resume: a primary-level button in the current mode color
  THEME.backgroundColor["button-mode"] = "var(--mode-accent)";
  THEME.backgroundColor["button-mode-hover"] = "var(--mode-accent-hover)";

  // Text styles: size, line height and weight (and tracking) in one class, named type-<name>.
  // Line height: 125% for headings, 145% for running text, rounded down to whole pixels
  // (16 / 23, 14 / 20, 12 / 17) and kept in rem so it scales with the text.
  const TYPE = {
    display: { fontSize: "3rem", lineHeight: "1.25", fontWeight: "700" },
    heading: { fontSize: "1.25rem", lineHeight: "1.25", fontWeight: "700" },
    "mode-label": { fontSize: "1.25rem", lineHeight: "1.25", fontWeight: "700", letterSpacing: "0.025em" },
    button: { fontSize: "1rem", lineHeight: "1.4375rem", fontWeight: "500" },
    control: { fontSize: "0.875rem", lineHeight: "1.25rem", fontWeight: "500" },
    body: { fontSize: "0.875rem", lineHeight: "1.25rem", fontWeight: "400" },
    caption: { fontSize: "0.75rem", lineHeight: "1.0625rem", fontWeight: "400" },
    // not a text style: the size of emoji used as icons
    emoji: { fontSize: "1.875rem", lineHeight: "1" },
  };

  // Tailwind plugin that turns TYPE into .type-* classes. They go in the components layer, so a
  // leading-* utility on the same element can still override the line height.
  const typePlugin = ({ addComponents }) =>
    addComponents(Object.fromEntries(Object.entries(TYPE).map(([name, css]) => [`.type-${name}`, css])));

  // The theme someone picked in Settings: "system" (follow the device, the default), "light" or
  // "dark". Kept in the browser's storage like the sound setting. Only a page whose <html> has the
  // data-themed attribute follows it; the others stay light. Applied here, in the head, so a dark
  // page doesn't flash white while the rest loads.
  const THEME_KEY = "violet-tomato-theme";
  const darkQuery = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
  const themeChoice = {
    get() {
      try { const v = localStorage.getItem(THEME_KEY); if (v === "light" || v === "dark") return v; } catch (err) {}
      return "system";
    },
    set(choice) {
      try {
        if (choice === "light" || choice === "dark") localStorage.setItem(THEME_KEY, choice);
        else localStorage.removeItem(THEME_KEY);
      } catch (err) {}
      themeChoice.apply();
      if (typeof window !== "undefined") window.dispatchEvent(new Event("themechange"));
    },
    apply() {
      if (typeof document === "undefined" || !document.documentElement.hasAttribute("data-themed")) return;
      const choice = themeChoice.get();
      const dark = choice === "dark" || (choice === "system" && !!darkQuery?.matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
    },
  };
  darkQuery?.addEventListener?.("change", () => themeChoice.apply());

  const TOKENS = { PALETTE, MODE_COLORS, THEMES, THEME, THEME_CSS, TYPE, typePlugin, themeChoice };
  // In a browser, define the theme variables right away (this file loads in the page's head).
  if (typeof document !== "undefined" && document.head && !document.getElementById("design-tokens-theme")) {
    const style = document.createElement("style");
    style.id = "design-tokens-theme";
    style.textContent = THEME_CSS;
    document.head.appendChild(style);
    themeChoice.apply();
  }
  // Always set the global: Storybook's production build bundles this file as a CommonJS module,
  // where `module` exists too, and its stories read the global.
  root.DESIGN_TOKENS = TOKENS;
  if (typeof module === "object" && module.exports) module.exports = TOKENS;
})(typeof globalThis !== "undefined" ? globalThis : this);
