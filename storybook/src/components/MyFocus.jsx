import React, { useId, useState } from "react";
import { MODE_COLORS, FOCUS_MIN as WORK_MIN, BREAK_MIN, LONG_BREAK_MIN } from "../tokens";
import { Button } from "./Button";
import { ChevronDownIcon, MinusIcon, PlusIcon } from "./Icons";
import { Popup } from "./Popup";
import { RadioGroup } from "./RadioGroup";
import { RoundsStepper } from "./RoundsStepper";
import { Tooltip } from "./Tooltip";

const CYCLES_BEFORE_LONG_BREAK = 4;
const tertiary = "flex items-center justify-center type-control text-button-tertiary hover:text-button-tertiary-hover aria-disabled:opacity-40 aria-disabled:cursor-not-allowed h-11";

// 100 → "1 h 40 min"; it can only wrap between the two
function formatMinutes(total) {
  const h = Math.floor(total / 60);
  const min = total % 60;
  return [h > 0 && `${h} h`, (min > 0 || h === 0) && `${min} min`].filter(Boolean).map((t) => t.replace(" ", "\u00A0")).join(" ");
}
const formatRounds = (n) => `${n} ${n === 1 ? "round" : "rounds"}`;
// n rounds with the breaks between them: 5 minutes, 30 after every fourth round
const minutesWithBreaks = (n) => {
  let total = n * WORK_MIN;
  for (let i = 1; i < n; i++) total += i % CYCLES_BEFORE_LONG_BREAK ? BREAK_MIN : LONG_BREAK_MIN;
  return total;
};

const dayStart = (date, addDays = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + addDays);
const totals = (rounds) => ({ rounds: rounds.filter((r) => r.ended).length, minutes: rounds.reduce((sum, r) => sum + r.minutes, 0) });

const FOCUS_UNITS = [{ value: "minutes", label: "Minutes" }, { value: "rounds", label: "Rounds" }];
const GOAL_UNITS = [FOCUS_UNITS[1], FOCUS_UNITS[0]];
// a goal in the other unit, about the same
const convertGoal = ({ unit, value }, to) =>
  unit === to ? value : to === "minutes" ? Math.min(480, Math.round((value * WORK_MIN) / 10) * 10) : Math.min(16, Math.max(1, Math.round(value / WORK_MIN)));

// Today's progress towards the daily goal
export function GoalRing({ value, goal, unit }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const part = Math.min(1, value / goal);
  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90" aria-hidden="true" focusable="false">
        <circle cx="48" cy="48" r={radius} fill="none" className="stroke-ring-track" strokeWidth="8" />
        {part > 0 && (
          <circle
            cx="48" cy="48" r={radius} fill="none" stroke={MODE_COLORS.focus.arc} strokeWidth="8"
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - part)}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {/* "480 of 480" only fits in the smaller size */}
        <span className={`${unit === "minutes" ? "type-caption" : "type-control"} text-primary tabular-nums`}>{value} of {goal}</span>
        {unit === "minutes" && <span className="type-caption text-secondary">min</span>}
      </div>
    </div>
  );
}

// − / minutes / +, like RoundsStepper, ten at a time
export function MinutesStepper({ label, value, onChange }) {
  const step =
    "w-11 h-11 flex items-center justify-center bg-button-secondary text-button-secondary hover:text-button-secondary-hover hover:bg-button-secondary-hover aria-disabled:opacity-40 aria-disabled:cursor-not-allowed";
  return (
    <div role="group" aria-label={label} className="inline-flex items-stretch rounded-xl border border-subtle">
      <Tooltip text="10 minutes less" hideOnPress>
        <button type="button" aria-label="10 minutes less" aria-disabled={value <= 10 || undefined} onClick={() => value > 10 && onChange(value - 10)} className={`${step} rounded-l-[calc(0.75rem-1px)]`}>
          <MinusIcon size={20} />
        </button>
      </Tooltip>
      <span className="w-28 flex items-center justify-center border-x border-subtle" aria-live="polite" aria-atomic="true">
        <span className="flex items-baseline gap-1.5 tabular-nums">
          <span className="type-heading text-primary">{value}</span>
          <span className="type-body text-primary">min</span>
        </span>
      </span>
      <Tooltip text="10 minutes more" hideOnPress>
        <button type="button" aria-label="10 minutes more" aria-disabled={value >= 480 || undefined} onClick={() => value < 480 && onChange(value + 10)} className={`${step} rounded-r-[calc(0.75rem-1px)]`}>
          <PlusIcon size={20} />
        </button>
      </Tooltip>
    </div>
  );
}

// Seven days as bars, ending today; the arrows go week by week back to the first round
export function FocusWeek({ rounds, today, goal }) {
  const [weeksAgo, setWeeksAgo] = useState(0);
  const [unit, setUnit] = useState("minutes");
  const BAR = 88; // px, the tallest bar
  const day = (i) => dayStart(today, i - 6 - 7 * weeksAgo);
  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const [from, to] = [day(i).getTime(), dayStart(day(i), 1).getTime()];
    return totals(rounds.filter((r) => r.id >= from && r.id < to));
  });
  const goalValue = goal && convertGoal(goal, unit);
  const max = Math.max(unit === "minutes" ? 2 * WORK_MIN : 4, goalValue || 0, ...days.map((d) => d[unit]));
  const format = (options) => new Intl.DateTimeFormat("en", options);
  const arrow =
    "flex items-center justify-center w-11 h-11 text-button-tertiary hover:text-button-tertiary-hover aria-disabled:opacity-40 aria-disabled:cursor-not-allowed";
  const oldest = rounds.length > 0 && rounds[0].id < day(0).getTime();
  return (
    <div className="w-full">
      <RadioGroup label="Show" hideLabel small options={FOCUS_UNITS} value={unit} onChange={setUnit} />
      <div className="flex items-center justify-between -mx-3 mt-2">
        <button type="button" aria-label="Previous week" aria-disabled={!oldest || undefined} onClick={() => oldest && setWeeksAgo(weeksAgo + 1)} className={arrow}>
          <ChevronDownIcon size={16} className="rotate-90" />
        </button>
        <span className="type-control text-primary text-center" aria-live="polite">{format({ day: "numeric", month: "short" }).formatRange(day(0), day(6))}</span>
        <button type="button" aria-label="Next week" aria-disabled={weeksAgo === 0 || undefined} onClick={() => weeksAgo > 0 && setWeeksAgo(weeksAgo - 1)} className={arrow}>
          <ChevronDownIcon size={16} className="-rotate-90" />
        </button>
      </div>
      <div role="list" className="relative flex gap-2 mt-2">
        {/* the daily goal */}
        {goal && <span aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-subtle" style={{ top: `${(20 + BAR * (1 - goalValue / max)) / 16}rem` }} />}
        {days.map((d, i) => (
          <div key={i} role="listitem" className="relative flex-1 flex flex-col items-center">
            <span className="sr-only">{`${format({ weekday: "long" }).format(day(i))}: ${unit === "minutes" ? formatMinutes(d.minutes) : formatRounds(d.rounds)}`}</span>
            <div aria-hidden="true" className="w-full flex flex-col justify-end items-center" style={{ height: `${(BAR + 20) / 16}rem` }}>
              <span className="type-caption text-primary tabular-nums h-5">{d[unit] || ""}</span>
              <span
                className="w-full max-w-8 rounded-lg"
                style={{ height: `${Math.max(4, (BAR * d[unit]) / max) / 16}rem`, background: d[unit] ? MODE_COLORS.focus.arc : "var(--stroke-ring-track)" }}
              />
            </div>
            <span aria-hidden="true" className={`type-caption mt-2 ${weeksAgo === 0 && i === 6 ? "text-primary" : "text-secondary"}`}>{format({ weekday: "short" }).format(day(i))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// The daily goal, in its own popup over "My focus"
export function GoalPopup({ goal = null, inline = false, onSave = () => {}, onClose = () => {} }) {
  const [unit, setUnit] = useState(goal?.unit ?? "rounds");
  const [value, setValue] = useState(goal?.value ?? 4);
  return (
    <Popup
      title="Daily goal"
      description="It stays the same every day until you change it."
      enterHint="Press Enter to save the goal, or Escape to cancel."
      primaryLabel="Save"
      onPrimary={() => onSave({ unit, value })}
      secondaryLabel={goal ? "Remove the goal" : "Cancel"}
      onSecondary={() => (goal ? onSave(null) : onClose())}
      inline={inline}
    >
      <div className="w-full flex flex-col items-start gap-3">
        <RadioGroup
          label="Daily goal" hideLabel small options={GOAL_UNITS} value={unit}
          onChange={(to) => {
            setValue(convertGoal({ unit, value }, to));
            setUnit(to);
          }}
        />
        {unit === "rounds" ? (
          // a goal always has a number: skip the stepper's "no limit"
          <RoundsStepper label="Daily goal" hideLabel value={value} onChange={(v) => setValue(v ?? (value === 16 ? 1 : 16))} />
        ) : (
          <MinutesStepper label="Daily goal" value={value} onChange={setValue} />
        )}
        <p className="type-caption text-secondary">
          {unit === "minutes"
            ? `about ${formatRounds(convertGoal({ unit, value }, "rounds"))}`
            : value === 1
            ? `${formatMinutes(WORK_MIN)} of focus`
            : `${formatMinutes(value * WORK_MIN)} of focus, ${formatMinutes(minutesWithBreaks(value))} with breaks`}
        </p>
      </div>
    </Popup>
  );
}

// "My focus": this person's minutes and rounds today, by day and in total, and a daily goal. Opened
// by the text button under the round count; personal, kept on this device and never shared with the room.
// rounds: [{ id: when it started (ms), sec: seconds of focus }], oldest first; runningId: the round going
// on now, its minutes count already, the round itself once it ends. Copy of MyFocus in discord/index.html.
export function MyFocus({ rounds: saved = [], goal = null, runningId = null, now = Date.now(), onGoal = () => {}, onDelete = () => {}, onClose = () => {} }) {
  const rounds = saved.map((r) => ({ id: r.id, minutes: Math.round(r.sec / 60), ended: r.id !== runningId })).filter((r) => r.minutes > 0);
  const today = dayStart(new Date(now));
  const since = (addDays) => totals(rounds.filter((r) => r.id >= dayStart(today, addDays).getTime()));
  const day = since(0);
  const titleId = useId();
  const empty = rounds.length === 0;
  const Total = (label, t) => (
    <div className="flex-1">
      <div className="type-caption text-secondary">{label}</div>
      <div className="type-heading text-primary mt-1">{formatMinutes(t.minutes)}</div>
      <div className="type-body text-secondary mt-1">{formatRounds(t.rounds)}</div>
    </div>
  );
  return (
      <div role="dialog" aria-labelledby={titleId} className="w-full max-w-[26rem] bg-page rounded-2xl border border-subtle shadow-xl p-6 flex flex-col items-center gap-6">
        <div className="w-full text-left">
          <h2 id={titleId} className="type-heading text-primary flex items-center gap-2">
            My focus
            <span className="type-caption px-2 py-0.5 rounded-full bg-radio-selected text-radio-selected">Beta</span>
          </h2>
          <p className="type-body text-secondary mt-3">Only you see this. Saved on this device.</p>
        </div>
        <div className="w-full text-left">
          <div className="flex items-center gap-5">
            {goal && <GoalRing value={day[goal.unit]} goal={goal.value} unit={goal.unit} />}
            <div>
              <div className="type-body text-secondary">Today</div>
              {/* smaller next to the ring, so that "1 h 40 min" fits on a phone */}
              <div className="type-display text-primary" style={goal ? { fontSize: "clamp(1.5rem, 7.5vw, 2.25rem)", lineHeight: 1.15 } : undefined}>{formatMinutes(day.minutes)}</div>
              <div className="type-body text-secondary">{day.rounds > 0 ? formatRounds(day.rounds) : day.minutes > 0 ? "Round in progress" : "No rounds yet"}</div>
            </div>
          </div>
          <button onClick={onGoal} className={`${tertiary} mt-1`}>{goal ? "Change the goal" : "Set a daily goal"}</button>
        </div>
        {!empty && (
          <>
            <FocusWeek rounds={rounds} today={today} goal={goal} />
            <div className="w-full flex gap-4 text-left">
              {Total("7 days", since(-6))}
              {Total("In total", totals(rounds))}
            </div>
          </>
        )}
        <div className="w-full">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          {(!empty || goal) && <button onClick={onDelete} className={`${tertiary} w-full mt-2 -mb-2`}>Delete all my data</button>}
        </div>
      </div>
  );
}
