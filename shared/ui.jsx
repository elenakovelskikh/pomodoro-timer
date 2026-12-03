// Shared by the website (index.html) and the Discord Activity (discord/index.html): constants,
// sounds, icons and the UI pieces both screens use. Loaded as a text/babel script before each
// page's own script; Babel's preset turns these top-level declarations into globals the page
// script then uses. Each page keeps its own modes and session logic.
//
// HistoryLog takes start/end as Dates or timestamps (the Activity's shared state stores numbers).
// playSound / SOUND_DURATION_MS kinds: "focusEnd" (a focus round just finished), "breakEnd".

const { useState, useEffect, useRef, useCallback, useId } = React;

const BREAK_MIN = 5;
const LONG_BREAK_MIN = 30;
const CYCLES_BEFORE_LONG_BREAK = 4;

// null = no long break at all — every 4th round just gets the regular short break instead
const LONG_BREAK_OPTIONS = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: null, label: "None" },
];

const START_WITH_OPTIONS = [
  { value: true, label: "Break" },
  { value: false, label: "Focus" },
];

const COMPLETION_HEADINGS = ["Great job!", "Nice work!", "You crushed it!", "Well done!", "Way to go!", "Amazing focus!"];


function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function formatClock(date) {
  const h = date.getHours().toString().padStart(2, "0");
  const m = date.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

const N = { G4:392.00, A4:440.00, C5:523.25, D5:587.33, E5:659.25, G5:783.99, A5:880.00, C6:1046.50, D6:1174.66, E6:1318.51, G6:1567.98 };

// One audio context for the page. Browsers only let it play after the person has clicked or
// pressed a key, so it's (re)started on every such input.
let audioCtx = null;
function audio() {
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}
["pointerdown", "keydown"].forEach((type) => document.addEventListener(type, audio, true));

// Plays the notes now, or delayMs from now; returns a function that cancels them. A sound booked
// ahead is played by the browser's audio engine on its own, so it comes on time even while the
// page is in the background and its timers only run about once a minute.
function playNotes(notes, delayMs = 0) {
  const ctx = audio();
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const now = ctx.currentTime + Math.max(0, delayMs) / 1000;
  notes.forEach(({ freq, to, start, dur, gain = 0.22, type = "sine" }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    const t0 = now + start;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur); // a glide, for the mute knock
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.02, dur / 8));
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(out);
    osc.start(t0);
    osc.stop(t0 + dur);
  });
  return () => out.disconnect();
}

const FANFARE_EXTENDED = [
  { freq: N.G4, start: 0,    dur: 0.2 },
  { freq: N.C5, start: 0.15, dur: 0.2 },
  { freq: N.E5, start: 0.30, dur: 0.2 },
  { freq: N.G5, start: 0.45, dur: 0.2 },
  { freq: N.C6, start: 0.60, dur: 0.2 },
  { freq: N.E6, start: 0.75, dur: 0.2 },
  { freq: N.G6, start: 0.90, dur: 0.25 },
  { freq: N.C6, start: 1.10, dur: 0.8 },
];

const PENTATONIC_CLIMB = [
  { freq: N.C5, start: 0,    dur: 0.22 },
  { freq: N.D5, start: 0.16, dur: 0.22 },
  { freq: N.E5, start: 0.32, dur: 0.22 },
  { freq: N.G5, start: 0.48, dur: 0.22 },
  { freq: N.A5, start: 0.64, dur: 0.22 },
  { freq: N.C6, start: 0.80, dur: 0.6 },
];

function playSound(kind, delayMs = 0) {
  // kind: "focusEnd" — a focus round just finished, "breakEnd" — a break just finished
  if (soundMuted) return () => {};
  return playNotes(kind === "focusEnd" ? FANFARE_EXTENDED : PENTATONIC_CLIMB, delayMs);
}

// how long each melody actually plays, used to hold off starting the next round
const SOUND_DURATION_MS = { focusEnd: 1900, breakEnd: 1400 };

// A short confirmation when the alerts are switched — played either way, so it bypasses the mute:
// a low, dull knock when they go off, two quick notes when they come back on. Both much shorter
// and quieter than the end-of-round melodies.
function playToggleSound(muting) {
  if (muting) playNotes([{ freq: 160, to: 110, start: 0, dur: 0.14, gain: 0.35 }]);
  else playNotes([{ freq: 783.99, start: 0, dur: 0.09, gain: 0.12 }, { freq: 523.25, start: 0.08, dur: 0.14, gain: 0.12 }]);
}

// Sound on/off: a personal setting for this device only — in the Activity it is never shared with
// the room, so one person can mute the end sounds without muting them for everyone. Kept in the
// browser's storage so it's remembered next time; if storage is blocked, it lasts until reload.
const SOUND_KEY = "violet-tomato-sound";
let soundMuted = false;
try { soundMuted = localStorage.getItem(SOUND_KEY) === "off"; } catch (err) {}
function setSoundMuted(muted) {
  soundMuted = muted;
  try {
    if (muted) localStorage.setItem(SOUND_KEY, "off");
    else localStorage.removeItem(SOUND_KEY);
  } catch (err) {}
  window.dispatchEvent(new Event("soundmutedchange"));
}
function useSoundMuted() {
  const [muted, setMuted] = useState(soundMuted);
  useEffect(() => {
    const update = () => setMuted(soundMuted);
    window.addEventListener("soundmutedchange", update);
    return () => window.removeEventListener("soundmutedchange", update);
  }, []);
  return muted;
}

// size is given in px at the default 16px root font size and rendered in rem, so icons scale with text
function Icon({ children, size = 18, className, style }) {
  return (
    <svg
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false"
      className={className}
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, ...style }}
    >
      {children}
    </svg>
  );
}
const PlayIcon = (props) => <Icon {...props}><polygon points="6 3 20 12 6 21 6 3" /></Icon>;
const PauseIcon = (props) => <Icon {...props}><rect x="14" y="4" width="4" height="16" rx="1" /><rect x="6" y="4" width="4" height="16" rx="1" /></Icon>;
const RotateCcwIcon = (props) => <Icon {...props}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></Icon>;
const SkipForwardIcon = (props) => <Icon {...props}><polygon points="5 4 15 12 5 20 5 4" /><line x1="19" x2="19" y1="5" y2="19" /></Icon>;
const ChevronDownIcon = (props) => <Icon {...props}><path d="m6 9 6 6 6-6" /></Icon>;
const ChevronUpIcon = (props) => <Icon {...props}><path d="m18 15-6-6-6 6" /></Icon>;
const MinusIcon = (props) => <Icon {...props}><line x1="5" y1="12" x2="19" y2="12" /></Icon>;
const PlusIcon = (props) => <Icon {...props}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></Icon>;
const SPEAKER = "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z";
const VolumeIcon = (props) => <Icon {...props}><path d={SPEAKER} /><path d="M16 9a5 5 0 0 1 0 6" /><path d="M19.364 18.364a9 9 0 0 0 0-12.728" /></Icon>;
// Lucide "volume-off": the speaker struck through — a slash reads as "off", like mic-off or bell-off
const VolumeOffIcon = (props) => <Icon {...props}><path d="M16 9a5 5 0 0 1 .95 2.293" /><path d="M19.364 5.636a9 9 0 0 1 1.889 9.96" /><path d="m2 2 20 20" /><path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11" /><path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686" /></Icon>;

// A proper ARIA radiogroup: one tab stop for the whole group (only the checked option is in the
// tab order), Left/Up and Right/Down move the checked option and keyboard focus together.
// The keyboard focus ring is the same as on every other button (see the <style> block).
function RadioGroup({ label, options, value, onChange }) {
  function handleKeyDown(e) {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const idx = options.findIndex((o) => o.value === value);
    const nextIdx = (idx + dir + options.length) % options.length;
    onChange(options[nextIdx].value);
    e.currentTarget.querySelectorAll('[role="radio"]')[nextIdx]?.focus();
  }

  return (
    <div className="w-full flex flex-col items-start gap-2">
      <div className="type-control text-label">{label}</div>
      <div role="radiogroup" aria-label={label} onKeyDown={handleKeyDown} className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(opt.value)}
              className={`px-6 py-3 rounded-xl type-control whitespace-nowrap ${
                selected
                  ? "ring-2 ring-inset ring-radio-selected bg-radio-selected text-radio-selected"
                  : "ring-1 ring-inset ring-radio hover:ring-radio-hover text-button-tertiary hover:text-button-tertiary-hover"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HistoryLog({ history }) {
  return (
    <div className="flex flex-col items-start gap-0.5 mt-4 text-left">
      {history.map((entry, i) => {
        const label = entry.type === "focus" ? "focus" : entry.type === "break" ? "break" : "long break";
        return (
          <div key={i} className="flex type-caption text-secondary">
            <span className="inline-block w-20">{label}</span>
            <span className="font-mono">
              {formatClock(new Date(entry.start))} – {formatClock(new Date(entry.end))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// What the timer is, below it: the timer fills the first screen and this starts after a scroll,
// followed by the footer. Mostly for people (and search engines) who want to know what the timer
// does before starting it. activity: the Discord Activity's version, where everyone shares one timer.
function About({ inert, activity = false }) {
  const h = "type-heading text-primary";
  const p = "type-body text-primary";
  return (
    <section inert={inert ? "" : undefined} aria-labelledby="about-heading" className="w-full max-w-xl mx-auto px-6 pt-16 pb-12 flex flex-col gap-10 text-left">
      <div className="flex flex-col gap-3">
        <h2 id="about-heading" className={h}>An automatic Pomodoro timer for study and coworking</h2>
        <p className={p}>
          Violet Tomato runs your focus rounds and breaks back to back, so you only press Start once. Each
          round ends with a short sound, and every round and break goes into a session log with its start
          and end time.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className={h}>How it works</h2>
        <ul className={`${p} list-disc pl-5 flex flex-col gap-1`}>
          <li>Focus for 25 minutes, then take a 5-minute break. The next round starts by itself.</li>
          <li>Every 4th round can end with a longer break of 15 or 30 minutes, or with none.</li>
          <li>Choose 1 to 16 rounds or no limit, and add more rounds when the session ends.</li>
          <li>Pause, reset or skip a round at any time, or start a long break early.</li>
          {activity && <li>Everyone in the Activity sees the same timer, and anyone can control it.</li>}
          <li>The timer keeps time in a background tab and plays its sound on time.</li>
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className={h}>FAQ</h2>
        {/* native disclosure widgets: keyboard and screen reader support come with them, and search
            engines read the collapsed answers too */}
        <div className="flex flex-col">
          <details className="group border-b border-subtle">
            <summary className="flex items-center justify-between gap-3 min-h-11 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden type-button text-primary">
              {"What is the Pomodoro Technique?"}
              <ChevronDownIcon size={16} className="shrink-0 text-button-tertiary transition-transform group-open:rotate-180" />
            </summary>
            <p className={`${p} pb-3`}>A way of working in short focused intervals, traditionally 25 minutes, separated by short breaks, with a longer break after every four rounds.</p>
          </details>
          <details className="group border-b border-subtle">
            <summary className="flex items-center justify-between gap-3 min-h-11 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden type-button text-primary">
              {"Why do I need breaks?"}
              <ChevronDownIcon size={16} className="shrink-0 text-button-tertiary transition-transform group-open:rotate-180" />
            </summary>
            <p className={`${p} pb-3`}>Attention fades during long stretches of work. A short break every 25 minutes lets you rest before you're drained, so you can keep focusing for longer over the day. The timer starts the break for you, so you don't have to remember.</p>
          </details>
          <details className="group border-b border-subtle">
            <summary className="flex items-center justify-between gap-3 min-h-11 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden type-button text-primary">
              {"Can it help with ADHD?"}
              <ChevronDownIcon size={16} className="shrink-0 text-button-tertiary transition-transform group-open:rotate-180" />
            </summary>
            <p className={`${p} pb-3`}>Many people with ADHD or AuDHD find that outside structure helps them focus and burn out less: short, clear rounds, switches that happen on their own, and a sound when it's time to change.</p>
          </details>
          <details className="group border-b border-subtle">
            <summary className="flex items-center justify-between gap-3 min-h-11 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden type-button text-primary">
              {"I'm in hyperfocus. Why should I stop?"}
              <ChevronDownIcon size={16} className="shrink-0 text-button-tertiary transition-transform group-open:rotate-180" />
            </summary>
            <p className={`${p} pb-3`}>Hyperfocus can be productive, but it's also easy to lose track of time, skip food and water, and crash afterwards. Tension can also make your back and neck ache. To avoid that, we recommend getting up during the break, even briefly: check whether you need the bathroom, drink a glass of water or have a snack. It's also a good moment to ask yourself whether you want to keep doing the same thing in the next round. Five minutes is short, so you won't forget what you were working on and can easily pick up where you left off.</p>
          </details>
          <details className="group border-b border-subtle">
            <summary className="flex items-center justify-between gap-3 min-h-11 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden type-button text-primary">
              {"Is it free? Do I need an account?"}
              <ChevronDownIcon size={16} className="shrink-0 text-button-tertiary transition-transform group-open:rotate-180" />
            </summary>
            <p className={`${p} pb-3`}>
              {activity
                ? "It's free and works without an account. The session is kept only while someone is in the Activity and is deleted when the last person leaves."
                : "It's free and works without an account. Nothing is saved: the log covers the current session and is cleared when you reload or close the page."}
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

// Mute button in the page's top right corner: a personal setting, apart from the timer controls,
// which act on the shared timer. A toggle button: its name stays "Mute sound" and aria-pressed
// says whether it's on.
// Small animations and the hover tooltips, as plain CSS (the pages turn all animations off with
// "reduce motion"):
// - speaker-wiggle: the speaker rocks briefly when the sound is switched on or off
// - reset-spin: the Reset arrow turns once, since resetting a paused 25:00 changes nothing visible
// - toast-in: the toast slides up
// - tip: a tooltip over an icon-only button, on hover (after a short pause, on devices that can
//   hover) and on keyboard focus; screen readers get the button's own name instead
const uiStyle = document.createElement("style");
uiStyle.textContent = `
  /* Safe areas (iPhone status bar, notch, home indicator). Inside Discord's mobile app the Activity
     fills the whole screen and Discord passes the insets as --discord-safe-area-inset-*; elsewhere
     env() applies (0 on the website, which doesn't extend under the status bar). Per Discord's docs. */
  :root {
    --sait: var(--discord-safe-area-inset-top, env(safe-area-inset-top, 0px));
    --saib: var(--discord-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
    --sail: var(--discord-safe-area-inset-left, env(safe-area-inset-left, 0px));
    --sair: var(--discord-safe-area-inset-right, env(safe-area-inset-right, 0px));
  }
  .safe-top-right { top: calc(0.75rem + var(--sait)); right: calc(0.75rem + var(--sair)); }
  .safe-bottom { bottom: calc(1.5rem + var(--saib)); }
  @keyframes speaker-wiggle { 0% { transform: rotate(0); } 30% { transform: rotate(-14deg); } 60% { transform: rotate(9deg); } 85% { transform: rotate(-4deg); } 100% { transform: rotate(0); } }
  .speaker-wiggle { animation: speaker-wiggle 380ms ease-out; transform-box: fill-box; transform-origin: 30% 50%; }
  @keyframes wave-ripple { 0% { transform: translateX(0); opacity: 1; } 35% { transform: translateX(2px); opacity: 0.4; } 70% { transform: translateX(-0.5px); opacity: 1; } 100% { transform: translateX(0); } }
  .wave-ripple { animation: wave-ripple 380ms ease-out; }
  .wave-ripple-late { animation: wave-ripple 380ms ease-out 60ms; }
  @keyframes reset-spin { from { transform: rotate(0); } to { transform: rotate(-360deg); } }
  .reset-spin { animation: reset-spin 450ms ease-in-out; }
  @keyframes toast-in { from { opacity: 0; transform: translateY(0.5rem); } to { opacity: 1; transform: none; } }
  .toast-in { animation: toast-in 200ms ease-out; }
  .tip { position: absolute; z-index: 30; pointer-events: none; white-space: nowrap; opacity: 0; transition: opacity 120ms; }
  @media (hover: hover) { .has-tip:hover .tip { opacity: 1; transition-delay: 300ms; } }
  .has-tip:has(:focus-visible:not([data-quiet-focus])) .tip { opacity: 1; }
  .has-tip .tip.tip-hold { opacity: 0; transition: none; }
`;
document.head.appendChild(uiStyle);

// Wraps an icon-only button with a tooltip naming what it does. side: "top" (centered above) or
// "bottom-end" (below, right-aligned, for a button in the page's top right corner). className
// positions the wrapper (e.g. "absolute top-3 right-3"). When the text changes (the button was
// just pressed and now does the opposite), the tooltip disappears and comes back with the new
// text only once the press animation is over (~0.4s with the usual 0.3s hover delay).
function Tooltip({ text, side = "top", className = "", inert, children }) {
  const [hold, setHold] = useState(false);
  const firstText = useRef(text);
  useEffect(() => {
    if (text === firstText.current) return;
    firstText.current = text;
    setHold(true);
    const release = setTimeout(() => setHold(false), 100);
    return () => clearTimeout(release);
  }, [text]);
  const place = side === "top" ? "bottom-full mb-2 left-1/2 -translate-x-1/2" : "top-full mt-1 right-0";
  // the tooltip is placed against the wrapper; one positioned by className already anchors it
  const anchor = /\b(absolute|fixed)\b/.test(className) ? "" : "relative";
  return (
    <span inert={inert ? "" : undefined} className={`has-tip ${anchor} inline-flex ${className}`}>
      {children}
      <span aria-hidden="true" className={`tip ${hold ? "tip-hold" : ""} ${place} px-2 py-1 rounded-lg bg-page text-primary border border-faint type-caption`}
        // a soft shadow, kept in code like the other shadows (no shadow tokens)
        style={{ boxShadow: "0 2px 6px rgb(0 0 0 / 0.08)" }}
      >
        {text}
      </span>
    </span>
  );
}

// The sound button's icon: the speaker with its waves, struck through when muted. The slash draws
// itself in (and retracts) and the speaker rocks, so the switch is noticeable. A mask cuts a gap
// around the slash, whatever the background.
function SoundIcon({ muted, animate }) {
  const maskId = useId();
  // The slash draws in by sliding a one-length dash onto the path. The gap after it is 3, not 1: with
  // a gap of 1 the next dash starts exactly at the path's end, and Safari/iOS draws that zero-length
  // dash as a round-cap dot by the speaker even when the slash is hidden.
  const slash = { strokeDasharray: "1 3", strokeDashoffset: muted ? 0 : 1.05, transition: "stroke-dashoffset 250ms ease-out" };
  return (
    <svg
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false" style={{ width: "1.25rem", height: "1.25rem" }}
    >
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <path d="m2 2 20 20" stroke="black" strokeWidth="6" pathLength="1" style={slash} />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path key={`s${animate}`} d={SPEAKER} className={animate ? "speaker-wiggle" : ""} />
        <path key={`w${animate}`} d="M16 9a5 5 0 0 1 0 6" className={animate ? "wave-ripple" : ""} />
        <path key={`W${animate}`} d="M19.364 18.364a9 9 0 0 0 0-12.728" className={animate ? "wave-ripple-late" : ""} />
      </g>
      <path d="m2 2 20 20" pathLength="1" style={slash} />
    </svg>
  );
}

// The toast at the bottom confirms the switch; in the Activity (activity) it adds that the setting
// is personal and doesn't mute the others.
function SoundToggle({ inert, activity = false }) {
  const muted = useSoundMuted();
  const [presses, setPresses] = useState(0); // 0 until the first press: no animation, no toast
  const [toastOn, setToastOn] = useState(false);
  useEffect(() => {
    if (!presses) return;
    setToastOn(true);
    const hide = setTimeout(() => setToastOn(false), 2000);
    return () => clearTimeout(hide);
  }, [presses]);
  return (
    <>
    <Tooltip text={muted ? "Unmute alerts" : "Mute alerts"} side="bottom-end" className="absolute safe-top-right z-10" inert={inert}>
      <button
        type="button"
        onClick={() => {
          playToggleSound(!muted);
          setSoundMuted(!muted);
          setPresses((n) => n + 1);
        }}
        aria-pressed={muted}
        aria-label="Mute alerts"
        className="flex items-center justify-center w-11 h-11 rounded-full text-button-tertiary hover:text-button-tertiary-hover"
      >
        <SoundIcon muted={muted} animate={presses} />
      </button>
    </Tooltip>
    {toastOn && (
      // centered by the full-width row, since the toast's own transform is taken by the animation
      <div className="fixed inset-x-0 safe-bottom z-50 flex justify-center pointer-events-none">
        <span key={presses} role="status" className="toast-in px-3 py-1 rounded-full bg-notice text-notice type-caption whitespace-nowrap">
          {muted ? "Alerts off" : "Alerts on"}
          {activity && " (only for you)"}
        </span>
      </div>
    )}
    </>
  );
}

// The links are 24px tall (WCAG 2.5.8 minimum target size) even though the text is 12px;
// the row's padding is trimmed to match, so the footer keeps its height.
// privacyHref: the page's privacy policy — the site's own relative page; the Activity passes a full
// address, since inside Discord only full links open (in the browser, through Discord).
function Credit({ inert, privacyHref = "privacy.html" }) {
  const link = "inline-flex items-center min-h-6 hover:text-label underline";
  return (
    <footer
      inert={inert ? "" : undefined}
      className="w-full flex items-center justify-center gap-1 py-[0.6875rem] type-caption text-muted"
    >
      <span>
        Made by{" "}
        <a href="https://www.linkedin.com/in/kovelskikh/" target="_blank" rel="noopener noreferrer" className={link}>
          Elena Kovelskikh<span className="sr-only"> on LinkedIn (opens in a new tab)</span>
        </a>
      </span>
      <span aria-hidden="true">·</span>
      <a href={privacyHref} target="_blank" rel="noopener noreferrer" className={link}>
        Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </footer>
  );
}

// The page moves focus itself in a few places (into a popup, back out, to Play/Pause), which
// screen readers rely on. Browsers then show the keyboard focus ring even after a tap or click,
// so when the last input was a pointer, the element is marked to hide the ring until a key
// is pressed or focus leaves it.
let lastInputWasPointer = false;
document.addEventListener("pointerdown", () => { lastInputWasPointer = true; }, true);
document.addEventListener("keydown", () => {
  lastInputWasPointer = false;
  delete document.activeElement?.dataset?.quietFocus;
}, true);
function moveFocus(el) {
  if (!el?.focus) return;
  if (lastInputWasPointer) {
    el.dataset.quietFocus = "";
    el.addEventListener("blur", () => delete el.dataset.quietFocus, { once: true });
  }
  el.focus();
}

// Rounds picker: − / value / +. value is a number of rounds or null for "no limit" (∞).
// The value is a polite live region, read out after each press.
function RoundsStepper({ label, value, onChange }) {
  const labelId = useId();
  const noLimit = value === null;
  // The values go round in a loop: ∞ → 1 → 2 → … → 16 → ∞. "No limit" counts as more than 16,
  // so "+" at 16 gives ∞ and "−" at ∞ gives 16; "+" at ∞ starts again from 1, "−" at 1 gives ∞.
  // Neither button is ever disabled.
  const fewer = () => onChange(noLimit ? 16 : value === 1 ? null : value - 1);
  const more = () => onChange(noLimit ? 1 : value === 16 ? null : value + 1);
  const step =
    "w-11 h-11 flex items-center justify-center bg-button-secondary text-button-secondary hover:text-button-secondary-hover hover:bg-button-secondary-hover";
  return (
    <div role="group" aria-labelledby={labelId} className="w-full flex flex-col items-start gap-2">
      <div id={labelId} className="type-control text-label">{label}</div>
      <div className="flex items-stretch rounded-xl border border-subtle">
        <Tooltip text="Fewer rounds">
          <button type="button" aria-label="Fewer rounds" onClick={fewer} className={`${step} rounded-l-xl`}>
            <MinusIcon size={20} />
          </button>
        </Tooltip>
        <span className="w-24 flex items-center justify-center border-x border-subtle" aria-live="polite" aria-atomic="true">
          <span className="flex items-baseline gap-1.5 tabular-nums">
            {noLimit ? (
              <>
                <span className="type-heading text-primary" aria-hidden="true">∞</span>
                <span className="sr-only">No limit</span>
              </>
            ) : (
              <>
                <span className="type-heading text-primary">{value}</span>
                <span className="type-body text-primary">{value === 1 ? "round" : "rounds"}</span>
              </>
            )}
          </span>
        </span>
        <Tooltip text="More rounds">
          <button type="button" aria-label="More rounds" onClick={more} className={`${step} rounded-r-xl`}>
            <PlusIcon size={20} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}

// Popup over the page: a modal dialog named by its title, with its text as the description, so
// screen readers read both when it opens. While focus is on the dialog itself (right after it
// opens), Enter runs onSubmit — the primary button with the current settings; once focus is on a
// control, Enter presses that control as usual. enterHint tells screen reader users about it.
// Focus moves into it when it opens and
// goes back to whatever had it before when it closes; Escape closes it if onClose is given.
// The page behind it is made inert by the caller, so Tab can't leave the dialog.
function Dialog({ title, description, enterHint, children, onSubmit, onClose }) {
  const titleId = useId();
  const descriptionId = useId();
  const hintId = useId();
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    moveFocus(ref.current);
    return () => moveFocus(previous);
  }, []);
  return (
    // The veil scrolls when the popup is taller than the screen (phone in landscape, 200% zoom);
    // otherwise the popup sits in the middle.
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-overlay"
      onKeyDown={onClose ? (e) => e.key === "Escape" && onClose() : undefined}
    >
      <div className="min-h-full flex items-center justify-center p-6">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={[description && descriptionId, enterHint && hintId].filter(Boolean).join(" ") || undefined}
        tabIndex={-1}
        onKeyDown={
          onSubmit
            ? (e) => {
                if (e.key !== "Enter" || e.target !== e.currentTarget) return;
                // otherwise the same keypress also clicks whatever button gets focus next
                e.preventDefault();
                onSubmit();
              }
            : undefined
        }
        className="w-full max-w-[26rem] bg-page rounded-2xl border border-subtle shadow-xl p-6 flex flex-col items-center gap-6 focus:outline-none"
      >
        <div className="w-full text-left">
          <h2 id={titleId} className="type-heading text-primary">{title}</h2>
          {description && <p id={descriptionId} className="type-body text-secondary mt-3">{description}</p>}
          {/* hidden: read only as part of the dialog's description when it opens, so the VoiceOver
              cursor doesn't stop on it (it would frame the whole popup for an invisible element) */}
          {enterHint && <p id={hintId} hidden>{enterHint}</p>}
        </div>
        {children}
      </div>
      </div>
    </div>
  );
}
