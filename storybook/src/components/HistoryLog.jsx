import React from "react";
import { formatClock } from "../tokens";

export function HistoryLog({ history }) {
  return (
    // a grid, so the times stay in one column when a label is longer in another language
    <div className="grid grid-cols-[auto_auto] gap-y-0.5 mt-4 text-left type-caption text-secondary">
      {history.map((entry, i) => {
        const label = entry.type === "focus" ? "Focus" : entry.type === "break" ? "Break" : "Long break";
        return (
          <React.Fragment key={i}>
            <span className="min-w-20 pr-2">{label}</span>
            <span className="font-mono">
              {formatClock(entry.start)} – {formatClock(entry.end)}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
}
