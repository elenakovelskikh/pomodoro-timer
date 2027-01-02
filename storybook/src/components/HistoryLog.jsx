import React from "react";
import { formatClock } from "../tokens";

// own, marks: only in the timer Activity, where people come and go while the session runs. own: this
// person's rounds, { start of the round (ms): their minutes in it }, shown beside them; marks: lines
// between the rows ("You joined at 10:32"), { index of the row below the line: [texts] }.
export function HistoryLog({ history, own, marks = {} }) {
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
        const minutes = entry.type === "focus" ? own?.[+entry.start] : undefined;
        const color = minutes === undefined ? "" : "text-primary";
        return (
          <React.Fragment key={i}>
            {lines(i)}
            <span className={`min-w-20 pr-2 ${color}`}>{label}</span>
            <span className={`font-mono ${color}`}>
              {formatClock(entry.start)} – {formatClock(entry.end)}
            </span>
            {own && <span className={`min-w-14 pl-3 text-right tabular-nums ${color}`}>{minutes !== undefined && `${minutes} min`}</span>}
          </React.Fragment>
        );
      })}
      {lines(history.length)}
    </div>
  );
}
