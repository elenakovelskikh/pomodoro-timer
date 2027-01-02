// Shared by the website (index.html), the Discord Activity (discord/index.html) and the Retro timers
// (discord-retro/index.html, retro.html): constants,
// sounds, icons and the UI pieces both screens use. Loaded as a text/babel script before each
// page's own script; Babel's preset turns these top-level declarations into globals the page
// script then uses. Each page keeps its own modes and session logic.
//
// HistoryLog takes start/end as Dates or timestamps (the Activity's shared state stores numbers).
// playSound / SOUND_DURATION_MS kinds: "focusEnd" (a focus round just finished), "breakEnd".

const { useState, useEffect, useRef, useCallback, useId } = React;

// Translation (see shared/i18n.js): tr("Start") is the text in the page's language. A page that
// doesn't load i18n.js stays English. useLang() re-renders a component (the
// page's root is enough) when the language is switched in Settings.
const tr = window.I18N ? window.I18N.tr : (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : text);
function useLang() {
  const [lang, setLang] = useState(() => window.I18N?.lang() ?? "en");
  useEffect(() => {
    const update = () => setLang(window.I18N?.lang() ?? "en");
    window.addEventListener("langchange", update);
    return () => window.removeEventListener("langchange", update);
  }, []);
  return lang;
}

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
// page is in the background and its timers only run about once a minute. volume: 0 to 1.
function playNotes(notes, delayMs = 0, volume = 1) {
  const ctx = audio();
  const out = ctx.createGain();
  out.gain.value = volume;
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
  return playNotes(kind === "focusEnd" ? FANFARE_EXTENDED : PENTATONIC_CLIMB, delayMs, loudness(sounds.alertsVolume));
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

// The sounds: a personal setting for this device only — in the Activity it is never shared with
// the room, so one person can mute the end sounds without muting them for everyone. Kept in the
// browser's storage so it's remembered next time; if storage is blocked, it lasts until reload.
//
// Every page has the sound alerts, on or off (SOUND_KEY). A page whose <html> has the data-ticking
// attribute (the timer Activity) also has ticking and the two volumes (SOUNDS_KEY), set in Settings.
// There the two switches are the only state: the speaker button turns both off and is struck
// through only while both are off; pressing it again brings back what was on (before).
const SOUND_KEY = "violet-tomato-sound";
const SOUNDS_KEY = "violet-tomato-sounds";
const HAS_TICKING = document.documentElement.hasAttribute("data-ticking");
const TICK_OPTIONS = [
  { value: "ticktock", label: "Tick-tock" },
  { value: "light", label: "Light (tick)" },
  { value: "soft", label: "Soft" },
];
let sounds = { alerts: true, ticking: false, tick: "ticktock", alertsVolume: 100, tickingVolume: 50, before: null };
let soundMuted = false; // the alerts are off
try {
  soundMuted = localStorage.getItem(SOUND_KEY) === "off";
  sounds.alerts = !soundMuted;
  const saved = HAS_TICKING && JSON.parse(localStorage.getItem(SOUNDS_KEY));
  if (saved) {
    const volume = (v, usual) => (v >= 10 && v <= 100 ? v : usual);
    sounds = {
      ...sounds,
      ticking: saved.ticking === true,
      tick: TICK_OPTIONS.some((o) => o.value === saved.tick) ? saved.tick : sounds.tick,
      alertsVolume: volume(saved.alertsVolume, 100),
      tickingVolume: volume(saved.tickingVolume, 50),
      before: saved.before || null,
    };
  }
} catch (err) {}
function setSounds(next) {
  sounds = { ...sounds, ...next };
  soundMuted = !sounds.alerts;
  try {
    if (soundMuted) localStorage.setItem(SOUND_KEY, "off");
    else localStorage.removeItem(SOUND_KEY);
    const { alerts, ...rest } = sounds;
    if (HAS_TICKING) localStorage.setItem(SOUNDS_KEY, JSON.stringify(rest));
  } catch (err) {}
  updateTicking();
  window.dispatchEvent(new Event("soundmutedchange"));
}
// the speaker button
function setSoundMuted(muted) {
  if (!HAS_TICKING) setSounds({ alerts: !muted });
  else if (muted) setSounds({ alerts: false, ticking: false, before: { alerts: sounds.alerts, ticking: sounds.ticking } });
  else setSounds({ ...(sounds.before || { alerts: true }), before: null });
}
function useSounds() {
  const [value, setValue] = useState(sounds);
  useEffect(() => {
    const update = () => setValue(sounds);
    update();
    window.addEventListener("soundmutedchange", update);
    return () => window.removeEventListener("soundmutedchange", update);
  }, []);
  return value;
}
// true: nothing is on, the speaker is struck through
function useSoundMuted() {
  const { alerts, ticking } = useSounds();
  return !alerts && !ticking;
}
// a slider's 10–100 as a gain; squared, because loudness isn't heard linearly
const loudness = (volume) => (volume / 100) ** 2;

// Ticking: one tick a second. A two-second recording (tick, tock) is drawn once per sound and looped
// by the audio engine, so it stays even while the page is in the background and its timers are slow.
const TICKS = {
  ticktock: (click, body) => [0, 1].forEach((at) => { click(at, at ? 1900 : 2700, 3, 3, 0.03); body(at, at ? 190 : 240, 0.35, 0.05); }),
  light: (click) => [0, 1].forEach((at) => click(at, at ? 5200 : 6000, 6, 2.2, 0.015)),
  soft: (click, body) => [0, 1].forEach((at) => { click(at, 700, 1, 0.9, 0.04); body(at, 130, 0.6, 0.09); }),
};
const tickLoops = {}; // sound → promise of its recording
function tickLoop(sound, rate) {
  return (tickLoops[sound] ??= (async () => {
    const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 2 * rate, rate);
    const noise = ctx.createBuffer(1, Math.ceil(rate * 0.1), rate);
    noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
    // a very short filtered noise…
    const click = (at, freq, q, gain, len) => {
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
      source.buffer = noise;
      filter.type = "bandpass";
      filter.frequency.value = freq;
      filter.Q.value = q;
      g.gain.setValueAtTime(gain, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      source.connect(filter).connect(g).connect(ctx.destination);
      source.start(at);
      source.stop(at + len);
    };
    // …and, for some, a low tone under it
    const body = (at, freq, gain, len) => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(gain, at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      osc.connect(g).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + len);
    };
    TICKS[sound](click, body);
    return ctx.startRendering();
  })());
}
const tickingReasons = new Set(); // why it should tick now: the focus round, a preview in Settings
let ticker = null; // what ticks now: { sound, gain, source }
function updateTicking() {
  const on = HAS_TICKING && sounds.ticking && tickingReasons.size > 0;
  if (ticker && (!on || ticker.sound !== sounds.tick)) {
    ticker.source?.stop();
    ticker.gain.disconnect();
    ticker = null;
  }
  if (!on) return;
  if (!ticker) {
    const ctx = audio();
    const mine = { sound: sounds.tick, gain: ctx.createGain(), source: null };
    ticker = mine;
    mine.gain.connect(ctx.destination);
    tickLoop(mine.sound, ctx.sampleRate)
      .then((loop) => {
        if (ticker !== mine) return; // switched off or to another sound meanwhile
        mine.source = ctx.createBufferSource();
        mine.source.buffer = loop;
        mine.source.loop = true;
        mine.source.connect(mine.gain);
        mine.source.start();
      })
      .catch((err) => console.error("Ticking failed:", err));
  }
  ticker.gain.gain.value = loudness(sounds.tickingVolume);
}
// Ticks while `on` (and ticking is switched on in Settings)
function useTicking(on, reason) {
  useEffect(() => {
    if (!on) return;
    tickingReasons.add(reason);
    updateTicking();
    return () => {
      tickingReasons.delete(reason);
      updateTicking();
    };
  }, [on, reason]);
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
// Lucide "settings" (a gear)
const SettingsIcon = (props) => <Icon {...props}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></Icon>;
const SPEAKER = "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z";
const VolumeIcon = (props) => <Icon {...props}><path d={SPEAKER} /><path d="M16 9a5 5 0 0 1 0 6" /><path d="M19.364 18.364a9 9 0 0 0 0-12.728" /></Icon>;
// Lucide "volume-off": the speaker struck through — a slash reads as "off", like mic-off or bell-off
const VolumeOffIcon = (props) => <Icon {...props}><path d="M16 9a5 5 0 0 1 .95 2.293" /><path d="M19.364 5.636a9 9 0 0 1 1.889 9.96" /><path d="m2 2 20 20" /><path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11" /><path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686" /></Icon>;

// A proper ARIA radiogroup: one tab stop for the whole group (only the checked option is in the
// tab order), Left/Up and Right/Down move the checked option and keyboard focus together.
// The keyboard focus ring is the same as on every other button (see the <style> block).
// small: lower pills, for a choice inside a group; hideLabel: the label is only read out.
function RadioGroup({ label, options, value, onChange, small = false, hideLabel = false }) {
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
      {!hideLabel && <div className="type-control text-label">{tr(label)}</div>}
      <div role="radiogroup" aria-label={tr(label)} onKeyDown={handleKeyDown} className="flex flex-wrap gap-2">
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
              className={`${small ? "px-4 h-9" : "px-6 py-3"} rounded-xl type-control whitespace-nowrap ${
                selected
                  ? "ring-2 ring-inset ring-radio-selected bg-radio-selected text-radio-selected"
                  : "ring-1 ring-inset ring-radio hover:ring-radio-hover text-button-tertiary hover:text-button-tertiary-hover"
              }`}
            >
              {tr(opt.label)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// own, marks: only in the timer Activity, where people come and go while the session runs. own: this
// person's rounds, { start of the round: their minutes in it }, shown beside them; marks: lines
// between the rows ("You joined at 10:32"), { index of the row below the line: [texts] }.
function HistoryLog({ history, own, marks = {} }) {
  const lines = (i) => marks[i]?.map((text) => (
    <div key={text} className="col-span-3 -mx-4 flex items-center gap-2 py-1.5">
      <span className="grow border-t border-subtle" />
      <span>{text}</span>
      <span className="grow border-t border-subtle" />
    </div>
  ));
  return (
    // a grid, so the times stay in one column when a label is longer in another language
    <div className={`grid ${own ? "grid-cols-[auto_auto_auto]" : "grid-cols-[auto_auto]"} gap-y-0.5 mt-4 text-left type-caption text-secondary`}>
      {history.map((entry, i) => {
        const label = entry.type === "focus" ? "Focus" : entry.type === "break" ? "Break" : "Long break";
        const minutes = entry.type === "focus" ? own?.[entry.start] : undefined;
        const color = minutes === undefined ? "" : "text-primary";
        return (
          <React.Fragment key={i}>
            {lines(i)}
            <span className={`min-w-20 pr-2 ${color}`}>{tr(label)}</span>
            <span className={`font-mono ${color}`}>
              {formatClock(new Date(entry.start))} – {formatClock(new Date(entry.end))}
            </span>
            {own && <span className={`min-w-14 pl-3 text-right tabular-nums ${color}`}>{minutes !== undefined && tr("{n} min", { n: minutes })}</span>}
          </React.Fragment>
        );
      })}
      {lines(history.length)}
    </div>
  );
}

// What the timer is, below it: the timer fills the first screen and this starts after a scroll,
// followed by the footer. Mostly for people (and search engines) who want to know what the timer
// does before starting it. activity: the Discord Activity's version, where everyone shares one timer.
function About({ inert, activity = false }) {
  const h = "type-heading text-primary";
  const p = "type-body text-primary";
  // [question, answer]: the English texts are the keys of their translations in i18n.js
  const faq = [
    ["What is the Pomodoro Technique?", "A way of working in short focused intervals, traditionally 25 minutes, separated by short breaks, with a longer break after every four rounds."],
    ["Why do I need breaks?", "Attention fades during long stretches of work. A short break every 25 minutes lets you rest before you're drained, so you can keep focusing for longer over the day. The timer starts the break for you, so you don't have to remember."],
    ["Can it help with ADHD?", "Many people with ADHD or AuDHD find that outside structure helps them focus and burn out less: short, clear rounds, switches that happen on their own, and a sound when it's time to change."],
    ["I'm in hyperfocus. Why should I stop?", "Hyperfocus can be productive, but it's also easy to lose track of time, skip food and water, and crash afterwards. Tension can also make your back and neck ache. To avoid that, we recommend changing position during the break, even briefly: get up if you've been sitting, or sit or lie down if you've been standing or walking. Check whether you need the bathroom, drink a glass of water or have a snack. It's also a good moment to look back at what you got done in these 25 minutes and ask yourself whether you want to keep doing the same thing in the next round. Five minutes is short, so you won't forget what you were working on and can easily pick up where you left off."],
    ["Can I use it with other people?", activity
      ? "Yes, that's what the Activity is for. Everyone in the voice channel sees the same timer and can start, pause or skip it, so you can study or cowork together, or simply keep each other company while you work."
      : "Yes. Share your screen or just this tab in a video call, and everyone sees the same timer: good for studying or coworking together, or for working alongside someone who keeps you company. If your group meets on Discord, Violet Tomato is also a Discord Activity, where everyone in the voice channel shares one timer and can control it."],
    ["Is it free? Do I need an account?", activity
      ? "It's free and works without an account. The session is kept only while someone is in the Activity and is deleted when the last person leaves. Your focus time is saved only on your device, and you can delete it in My focus."
      : "It's free and works without an account. The log covers only the current session and is cleared when you reload or close the page. The browser only remembers your settings: sound, language and theme."],
    ["Why is the sound sometimes late?", activity
      ? "If Discord is minimised or in the background, the sound can come up to a minute late. The timer itself keeps the right time."
      : "If this tab is in the background or the browser is minimised, the sound can come up to a minute late. The timer itself keeps the right time."],
  ];
  return (
    <section inert={inert ? "" : undefined} aria-labelledby="about-heading" className="w-full max-w-xl mx-auto px-6 pt-16 pb-12 flex flex-col gap-10 text-left">
      <div className="flex flex-col gap-3">
        <h2 id="about-heading" className={h}>{tr("An automatic Pomodoro timer for study and coworking")}</h2>
        <p className={p}>
          {tr("Violet Tomato runs your focus rounds and breaks back to back, so you only press Start once. Each round ends with a short sound, and every round and break goes into a session log with its start and end time.")}
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className={h}>{tr("How it works")}</h2>
        <ul className={`${p} list-disc pl-5 flex flex-col gap-1`}>
          <li>{tr("Focus for 25 minutes, then take a 5-minute break. The next round starts by itself.")}</li>
          <li>{tr("Every fourth round can end with a longer break of 15 or 30 minutes, or with none.")}</li>
          <li>{tr("Choose 1 to 16 rounds or no limit, and add more rounds when the session ends.")}</li>
          <li>{tr("Pause, reset or skip a round at any time, or start a long break early.")}</li>
          {activity && <li>{tr("Everyone in the Activity sees the same timer, and anyone can control it.")}</li>}
          <li>{tr("The timer keeps time in a background tab.")}</li>
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className={h}>{tr("FAQ")}</h2>
        {/* native disclosure widgets: keyboard and screen reader support come with them, and search
            engines read the collapsed answers too */}
        <div className="flex flex-col">
          {faq.map(([q, a]) => (
            <details key={q} className="group border-b border-subtle">
              <summary className="flex items-center justify-between gap-3 min-h-11 py-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden type-button text-primary">
                {tr(q)}
                <ChevronDownIcon size={16} className="shrink-0 text-button-tertiary transition-transform group-open:rotate-180" />
              </summary>
              <p className={`${p} pb-3`}>{tr(a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// Small animations and the hover tooltips, as plain CSS (the pages turn all animations off with
// "reduce motion"):
// - speaker-wiggle, wave-ripple: the speaker rocks and its waves ripple when the sound is switched
// - toast-in: the toast slides up
// - reset-spin: the Reset arrow turns once, since resetting a paused 25:00 changes nothing visible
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
  /* the button to the left of the corner one, which is 2.75rem wide */
  .safe-top-right-2 { top: calc(0.75rem + var(--sait)); right: calc(3.5rem + var(--sair)); }
  .safe-bottom { bottom: calc(1.5rem + var(--saib)); }
  /* above the footer, for the toast of the link that is in it */
  .safe-bottom-footer { bottom: calc(5.25rem + var(--saib)); }
  @media (max-width: 700px) { .safe-bottom-footer { bottom: calc(7rem + var(--saib)); } } /* three links, one above the other */
  @keyframes speaker-wiggle { 0% { transform: rotate(0); } 30% { transform: rotate(-14deg); } 60% { transform: rotate(9deg); } 85% { transform: rotate(-4deg); } 100% { transform: rotate(0); } }
  .speaker-wiggle { animation: speaker-wiggle 380ms ease-out; transform-box: fill-box; transform-origin: 30% 50%; }
  @keyframes wave-ripple { 0% { transform: translateX(0); opacity: 1; } 35% { transform: translateX(2px); opacity: 0.4; } 70% { transform: translateX(-0.5px); opacity: 1; } 100% { transform: translateX(0); } }
  .wave-ripple { animation: wave-ripple 380ms ease-out; }
  .wave-ripple-late { animation: wave-ripple 380ms ease-out 60ms; }
  @keyframes reset-spin { from { transform: rotate(0); } to { transform: rotate(-360deg); } }
  .reset-spin { animation: reset-spin 450ms ease-in-out; }
  @keyframes toast-in { from { opacity: 0; transform: translateY(0.5rem); } to { opacity: 1; transform: none; } }
  .toast-in { animation: toast-in 200ms ease-out; }
  /* fades out 0.5 s after the pointer leaves, so a tooltip doesn't vanish the moment the cursor slips off */
  .tip { position: absolute; z-index: 30; white-space: nowrap; cursor: text; -webkit-user-select: text; user-select: text; opacity: 0; visibility: hidden; transition: opacity 120ms 500ms, visibility 120ms 500ms; }
  /* The pointer can move onto the tooltip and it stays: visibility (not just opacity) keeps a hidden one
     from reacting, and this invisible edge fills the gap to the button (8px above it, 4px below). */
  .tip::before { content: ""; position: absolute; z-index: -1; inset: calc(-0.25rem - 1px) 0 calc(-0.5rem - 1px); }
  @media (hover: hover) { .has-tip:hover .tip { opacity: 1; visibility: visible; transition-delay: 300ms; } }
  .has-tip:has(:focus-visible:not([data-quiet-focus])) .tip { opacity: 1; visibility: visible; transition-delay: 0ms; }
  /* its text can be selected: while the mouse button is held, it stays even if the pointer slips off */
  .has-tip .tip:active { opacity: 1; visibility: visible; transition-delay: 0ms; }
  /* the volume slider: --part is how far it's filled */
  .slider { appearance: none; -webkit-appearance: none; display: block; width: 100%; height: 2.75rem; background: transparent; cursor: pointer; }
  .slider::-webkit-slider-runnable-track { height: 0.375rem; border-radius: 1rem; background: linear-gradient(to right, var(--bg-button-primary) var(--part), var(--stroke-ring-track) var(--part)); }
  .slider::-webkit-slider-thumb { -webkit-appearance: none; width: 1.25rem; height: 1.25rem; margin-top: -0.4375rem; border-radius: 50%; background: var(--bg-button-primary); }
  .slider::-moz-range-track { height: 0.375rem; border-radius: 1rem; background: var(--stroke-ring-track); }
  .slider::-moz-range-progress { height: 0.375rem; border-radius: 1rem; background: var(--bg-button-primary); }
  .slider::-moz-range-thumb { width: 1.25rem; height: 1.25rem; border: 0; border-radius: 50%; background: var(--bg-button-primary); }
  .has-tip .tip.tip-hold { opacity: 0; visibility: hidden; transition: none; }
`;
document.head.appendChild(uiStyle);

// Wraps an icon-only button with a tooltip naming what it does. side: "top" (centered above) or
// "bottom-end" (below, right-aligned, for a button in the page's top right corner). className
// positions the wrapper (e.g. "absolute top-3 right-3"). When the text changes (the button was
// just pressed and now does the opposite), the tooltip disappears and comes back with the new
// text only once the press animation is over (~0.4s with the usual 0.3s hover delay). hideOnPress: gone after a
// press until the pointer (or keyboard focus) leaves and comes back, for buttons pressed many times.
function Tooltip({ text, side = "top", className = "", inert, hideOnPress = false, children }) {
  const [hold, setHold] = useState(false);
  const [pressed, setPressed] = useState(false);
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
    <span
      inert={inert ? "" : undefined}
      className={`has-tip ${anchor} inline-flex ${className}`}
      onClick={hideOnPress ? (e) => e.target.closest("button") && setPressed(true) : undefined}
      onPointerLeave={hideOnPress ? () => setPressed(false) : undefined}
      onBlur={hideOnPress ? () => setPressed(false) : undefined}
    >
      {children}
      <span aria-hidden="true" className={`tip ${hold || pressed ? "tip-hold" : ""} ${place} px-2 py-1 rounded-lg bg-page text-primary border border-faint type-caption`}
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

// Sound on/off, to the left of the Settings gear: a personal setting, apart from the timer controls,
// which act on the shared timer. A toggle button: its name stays "Mute sound alerts" and
// aria-pressed says whether it's on. The toast at the bottom confirms the switch; in the Activity (activity) it adds that the setting
// is personal and doesn't mute the others. Where there is ticking too, it switches both (see setSoundMuted).
// raised: above the veil of the start popup, so that it can be pressed while that is open.
const SOUND_TEXTS = HAS_TICKING
  ? { mute: "Mute all sounds", unmute: "Turn sound on", off: "All sounds off", on: "Sound on" }
  : { mute: "Mute sound alerts", unmute: "Unmute sound alerts", off: "Sound alerts off", on: "Sound alerts on" };
function SoundToggle({ inert, activity = false, raised = false }) {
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
    <Tooltip text={tr(muted ? SOUND_TEXTS.unmute : SOUND_TEXTS.mute)} side="bottom-end" className={`absolute safe-top-right-2 ${raised ? "z-[55]" : "z-10"}`} inert={inert}>
      <button
        type="button"
        onClick={() => {
          playToggleSound(!muted);
          setSoundMuted(!muted);
          setPresses((n) => n + 1);
        }}
        aria-pressed={muted}
        aria-label={tr(SOUND_TEXTS.mute)}
        className="flex items-center justify-center w-11 h-11 rounded-full text-button-tertiary hover:text-button-tertiary-hover"
      >
        <SoundIcon muted={muted} animate={presses} />
      </button>
    </Tooltip>
    {toastOn && (
      // centered by the full-width row, since the toast's own transform is taken by the animation
      <div className="fixed inset-x-0 safe-bottom z-50 flex justify-center pointer-events-none">
        <span key={presses} role="status" className="toast-in px-3 py-1 rounded-full bg-notice text-notice type-caption whitespace-nowrap">
          {tr(muted ? SOUND_TEXTS.off : SOUND_TEXTS.on)}
          {activity && ` ${tr("(only for you)")}`}
        </span>
      </div>
    )}
    </>
  );
}

// Copies text from inside Discord's frame, which doesn't let the Activity use navigator.clipboard: the
// older execCommand works there, but only right in the click, so it goes first. True if it was copied.
async function copyText(text) {
  const focused = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"; // 16px: iOS doesn't zoom in
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, text.length);
  let copied = false;
  try { copied = document.execCommand("copy"); } catch (err) {}
  field.remove();
  focused?.focus({ preventScroll: true });
  if (copied) return true;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("Copying failed:", err);
    return false;
  }
}

// "Copy app link" in the footer, only in the Discord Activity: copies the address of the Activity's page
// in Discord's app directory (Launch and Add are there) to send to friends, and a toast confirms it.
// It isn't an invitation to the current room. Discord's own share window (shareLink) isn't an
// option: it only opens for apps where people sign in with Discord, which takes a server.
function CopyLinkButton({ href, className }) {
  const [result, setResult] = useState({ presses: 0, copied: false });
  const [toastOn, setToastOn] = useState(false);
  useEffect(() => {
    if (!result.presses) return;
    setToastOn(true);
    const hide = setTimeout(() => setToastOn(false), 2000);
    return () => clearTimeout(hide);
  }, [result]);
  const copy = async () => {
    const copied = await copyText(href);
    setResult((r) => ({ presses: r.presses + 1, copied }));
  };
  return (
    <>
      <button type="button" onClick={copy} className={className}>
        {tr("Copy app link")}
      </button>
      {toastOn && (
        <div className="fixed inset-x-0 safe-bottom-footer z-50 flex justify-center pointer-events-none">
          <span key={result.presses} role="status" className="toast-in px-3 py-1 rounded-full bg-notice text-notice type-caption whitespace-nowrap">
            {tr(result.copied ? "Link copied" : "Couldn't copy the link")}
          </span>
        </div>
      )}
    </>
  );
}

const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

// Settings: the gear in the page's top right corner opens a popup with this device's personal
// settings — language and theme (the sound has its own button, SoundToggle). They are kept in the
// browser's storage and, in the Activity, never shared with the room. A choice is seen at once; Apply keeps it, and
// Cancel, Escape or a click on the veil around the popup puts everything back. A native modal <dialog>: the browser makes the
// page behind it inert, closes it on Escape and gives focus back to the gear. As in the other
// popups, focus starts on the popup itself, where Enter runs Apply.
// A page with ticking (see HAS_TICKING) also has the two sounds here. raised: as in SoundToggle.
function Settings({ inert, activity = false, raised = false }) {
  const ref = useRef(null);
  const titleId = useId();
  const hintId = useId();
  const noteId = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    moveFocus(dialog);
    // keep the page behind from scrolling, as with the other popups
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
      dialog.close();
    };
  }, [open]);
  return (
    <>
      <Tooltip text={tr("Settings")} side="bottom-end" className={`absolute safe-top-right ${raised ? "z-[55]" : "z-10"}`} inert={inert}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label={tr("Settings")}
          className="flex items-center justify-center w-11 h-11 rounded-full text-button-tertiary hover:text-button-tertiary-hover"
        >
          <SettingsIcon size={20} />
        </button>
      </Tooltip>
      <dialog
        ref={ref}
        tabIndex={-1}
        aria-labelledby={titleId}
        aria-describedby={activity ? `${noteId} ${hintId}` : hintId}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // a click on the veil lands on the dialog element itself, outside its box
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) setOpen(false);
        }}
        className="w-[calc(100%-3rem)] max-w-[26rem] max-h-[calc(100%-3rem)] m-auto p-0 bg-page text-primary rounded-2xl border border-subtle shadow-xl focus:outline-none"
      >
        {open && <SettingsForm dialogRef={ref} titleId={titleId} hintId={hintId} noteId={activity ? noteId : null} onClose={() => setOpen(false)} />}
      </dialog>
    </>
  );
}

// An on/off switch in the row of its heading, with a line of text under it
function Switch({ label, hint, on, onChange }) {
  const hintId = useId();
  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={hintId}
        onClick={() => onChange(!on)}
        className="w-full min-h-11 flex items-center justify-between gap-3 type-control text-label text-left"
      >
        {tr(label)}
        <span className="shrink-0 w-11 h-6 p-0.5 rounded-full transition-colors" style={{ backgroundColor: on ? "var(--bg-button-primary)" : "var(--text-button-tertiary)" }}>
          <span className={`block w-5 h-5 rounded-full bg-[#fff] transition-transform ${on ? "translate-x-5" : ""}`} />
        </span>
      </button>
      <p id={hintId} className="type-caption text-secondary">{tr(hint)}</p>
    </div>
  );
}

// Volume, 10 to 100%: never 0, turning a sound off is the switch's job. label: what it's the volume
// of, for screen readers. onDone: let go, e.g. to play the sound at the new volume.
function VolumeSlider({ label, value, onChange, onDone }) {
  return (
    <label className="block">
      <span className="flex justify-between type-body text-label">
        <span>{tr("Volume")}</span>
        <span className="tabular-nums text-secondary">{value}%</span>
      </span>
      <input
        type="range" min={10} max={100} step={10} value={value}
        aria-label={`${tr(label)}: ${tr("Volume")}`}
        aria-valuetext={`${value}%`}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={onDone}
        onKeyUp={(e) => /^(Arrow|Page|Home|End)/.test(e.key) && onDone?.()}
        className="slider"
        style={{ "--part": `${((value - 10) / 90) * 100}%` }}
      />
    </label>
  );
}

// The two sounds in Settings: each has its switch and, while it's on, what belongs to it. Changing
// one lets it be heard: the focus-end melody, or a few seconds of ticking.
function SoundSettings() {
  const { alerts, ticking, tick, alertsVolume, tickingVolume } = useSounds();
  const stopMelody = useRef(() => {});
  const playMelody = () => {
    stopMelody.current();
    stopMelody.current = playSound("focusEnd");
  };
  useEffect(() => () => stopMelody.current(), []);
  const [previews, setPreviews] = useState(0);
  const [preview, setPreview] = useState(false);
  useTicking(preview, "preview");
  useEffect(() => {
    if (!previews) return;
    setPreview(true);
    const end = setTimeout(() => setPreview(false), 4000);
    return () => clearTimeout(end);
  }, [previews]);
  const changeTicking = (next) => {
    setSounds(next);
    setPreviews((n) => n + 1);
  };
  return (
    <>
      <section className="flex flex-col gap-3">
        <Switch
          label="Sound alerts" hint="When focus or a break ends." on={alerts}
          onChange={(on) => {
            setSounds({ alerts: on, before: null });
            if (on) playMelody();
            else stopMelody.current();
          }}
        />
        {alerts && <VolumeSlider label="Sound alerts" value={alertsVolume} onChange={(v) => setSounds({ alertsVolume: v })} onDone={playMelody} />}
      </section>
      <section className="flex flex-col gap-3">
        <Switch label="Ticking" hint="One tick a second, only during focus. Only you hear it." on={ticking} onChange={(on) => changeTicking({ ticking: on, before: null })} />
        {ticking && (
          <>
            <RadioGroup label="Ticking sound" hideLabel small options={TICK_OPTIONS} value={tick} onChange={(v) => changeTicking({ tick: v })} />
            <VolumeSlider label="Ticking" value={tickingVolume} onChange={(v) => changeTicking({ tickingVolume: v })} />
          </>
        )}
      </section>
    </>
  );
}

// The popup's contents. Mounted each time it opens, so the choices start from the current settings.
function SettingsForm({ dialogRef, titleId, hintId, noteId, onClose }) {
  const { themeChoice, MODE_COLORS: modeColors } = window.DESIGN_TOKENS;
  const [lang, setLang] = useState(() => window.I18N?.lang() ?? "en");
  const [theme, setTheme] = useState(() => themeChoice.get());
  const langOptions = (window.I18N?.LANGS ?? []).map((l) => ({ value: l, label: window.I18N.LANG_NAMES[l] }));

  // Each choice works right away; what it was before comes back however the popup goes away without
  // Apply (Cancel, Escape, the veil, the session ending for everyone, the page being closed).
  const applied = useRef(false);
  useEffect(() => {
    const before = { lang: window.I18N?.choice(), theme: themeChoice.get(), sounds };
    const putBack = () => {
      if (applied.current) return;
      if (window.I18N && window.I18N.choice() !== before.lang) window.I18N.setChoice(before.lang);
      if (themeChoice.get() !== before.theme) themeChoice.set(before.theme);
      if (sounds !== before.sounds) setSounds(before.sounds);
    };
    window.addEventListener("pagehide", putBack);
    return () => {
      window.removeEventListener("pagehide", putBack);
      putBack();
    };
  }, []);
  function chooseLang(l) {
    if (l === lang) return;
    window.I18N.setChoice(l);
    setLang(l);
  }
  function chooseTheme(c) {
    themeChoice.set(c);
    setTheme(c);
  }
  function apply() {
    applied.current = true;
    onClose();
  }

  // Enter on the popup itself applies; on a control it presses that control as usual
  const applyRef = useRef(apply);
  applyRef.current = apply;
  useEffect(() => {
    const dialog = dialogRef.current;
    const onKeyDown = (e) => {
      if (e.key !== "Enter" || e.target !== dialog) return;
      e.preventDefault();
      applyRef.current();
    };
    dialog.addEventListener("keydown", onKeyDown);
    return () => dialog.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="p-6 flex flex-col gap-6">
      <div>
        <h2 id={titleId} className="type-heading text-primary">{tr("Settings")}</h2>
        {/* in the Activity the timer is shared, the settings aren't */}
        {noteId && <p id={noteId} className="type-body text-secondary mt-3">{tr(HAS_TICKING
          ? "These settings are only for you. Other participants keep their own language, theme and sounds."
          : "These settings are only for you. Other participants keep their own language and theme.")}</p>}
      </div>
      <p id={hintId} hidden>{tr("Press Enter to apply the settings, or Escape to cancel.")}</p>
      {window.I18N && <RadioGroup label="Language" options={langOptions} value={lang} onChange={chooseLang} />}
      <RadioGroup label="Theme" options={THEME_OPTIONS} value={theme} onChange={chooseTheme} />
      {HAS_TICKING && <SoundSettings />}
      {/* same row as in "Add more rounds": one line while both fit, else Apply above Cancel */}
      <div className="w-full mt-4 flex flex-wrap-reverse gap-2">
        <button
          type="button"
          onClick={onClose}
          className="grow h-11 px-6 rounded-xl bg-button-secondary type-button text-button-secondary hover:text-button-secondary-hover hover:bg-button-secondary-hover whitespace-nowrap"
        >
          {tr("Cancel")}
        </button>
        <button
          type="button"
          onClick={apply}
          className="grow-[999] h-11 px-6 rounded-xl text-button-primary type-button bg-button-primary hover:bg-button-primary-hover whitespace-nowrap"
          style={{ boxShadow: `0 2px 8px -2px ${modeColors.focus.shadow}59` }}
        >
          {tr("Apply")}
        </button>
      </div>
    </div>
  );
}

// The footer: the privacy link, before it "Request a feature or report a bug" (the site and the timer Activity) and "Copy app link"
// (only the timer Activity). The links are 24px tall (WCAG 2.5.8 minimum target size) even though the text is 12px;
// the row's padding is trimmed to match, so the footer keeps its height.
// privacyHref: the page's privacy policy — the site's own relative page; the Activity passes a full
// address, since inside Discord only full links open (in the browser, through Discord).
// feedbackHref: the Google form for bugs and ideas; without it there is no such link.
function Credit({ inert, privacyHref = "privacy.html", appHref, feedbackHref }) {
  const link = "inline-flex items-center min-h-6 hover:text-label underline";
  return (
    <footer
      inert={inert ? "" : undefined}
      className="w-full flex items-center justify-center gap-x-2 gap-y-1 max-[700px]:flex-col py-[0.6875rem] type-caption text-secondary"
    >
      {appHref && (
        <>
          <CopyLinkButton href={appHref} className={link} />
          <span aria-hidden="true" className="max-[700px]:hidden">·</span>
        </>
      )}
      {feedbackHref && (
        <>
          <a href={feedbackHref} target="_blank" rel="noopener noreferrer" className={link}>
            {tr("Request a feature or report a bug")}<span className="sr-only"> {tr("(opens in a new tab)")}</span>
          </a>
          <span aria-hidden="true" className="max-[700px]:hidden">·</span>
        </>
      )}
      <a href={privacyHref} target="_blank" rel="noopener noreferrer" className={link}>
        {tr("Privacy Policy")}<span className="sr-only"> {tr("(opens in a new tab)")}</span>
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
// hideLabel: the label is only read out (when the popup's title already says it).
function RoundsStepper({ label, value, onChange, hideLabel = false }) {
  const labelId = useId();
  const noLimit = value === null;
  // The values go round in a loop: ∞ → 1 → 2 → … → 16 → ∞. "No limit" counts as more than 16,
  // so "+" at 16 gives ∞ and "−" at ∞ gives 16; "+" at ∞ starts again from 1, "−" at 1 gives ∞.
  // Neither button is ever disabled.
  const fewer = () => onChange(noLimit ? 16 : value === 1 ? null : value - 1);
  const more = () => onChange(noLimit ? 1 : value === 16 ? null : value + 1);
  // the buttons sit inside the 1px frame, so their corners are 1px tighter than its rounded-xl
  const step =
    "w-11 h-11 flex items-center justify-center bg-button-secondary text-button-secondary hover:text-button-secondary-hover hover:bg-button-secondary-hover";
  return (
    <div role="group" aria-labelledby={labelId} className="w-full flex flex-col items-start gap-2">
      <div id={labelId} className={hideLabel ? "sr-only" : "type-control text-label"}>{tr(label)}</div>
      <div className="flex items-stretch rounded-xl border border-subtle">
        <Tooltip text={tr("Remove a round")} hideOnPress>
          <button type="button" aria-label={tr("Remove a round")} onClick={fewer} className={`${step} rounded-l-[calc(0.75rem-1px)]`}>
            <MinusIcon size={20} />
          </button>
        </Tooltip>
        <span className="w-28 flex items-center justify-center border-x border-subtle" aria-live="polite" aria-atomic="true">
          <span className="flex items-baseline gap-1.5 tabular-nums">
            {noLimit ? (
              <>
                <span className="type-heading text-primary" aria-hidden="true">∞</span>
                <span className="sr-only">{tr("No limit")}</span>
              </>
            ) : (
              <>
                <span className="type-heading text-primary">{value}</span>
                <span className="type-body text-primary">{tr("round", { n: value })}</span>
              </>
            )}
          </span>
        </span>
        <Tooltip text={tr("Add a round")} hideOnPress>
          <button type="button" aria-label={tr("Add a round")} onClick={more} className={`${step} rounded-r-[calc(0.75rem-1px)]`}>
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
// The page behind it is made inert by the caller, so Tab can't leave the dialog. modal = false: some
// of the page stays usable next to it (the sound and Settings buttons beside the start popup).
// inert: another popup is open on top of this one.
function Dialog({ title, description, enterHint, children, onSubmit, onClose, modal = true, inert = false }) {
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
        aria-modal={modal || undefined}
        inert={inert ? "" : undefined}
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
