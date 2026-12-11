import { periodDayKeys } from "../../utils/dates.js";
import "./HabitRatio.css";

/* How many habit ticks landed out of how many were available, across
   three windows.

   The denominator is habits × days *elapsed*, not days in the period.
   On a Monday, "3 of 28" reads as failure when the week has barely
   started; "3 of 4" is the honest number. */

const PERIODS = [
  { id: "day", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
];

function HabitRatio({ habits, checkins }) {
  if (habits.length === 0) {
    return (
      <p className="habit-ratio__empty">
        Open the Habits tab to start tracking.
      </p>
    );
  }

  const checkedDates = checkins.map((c) => c.date);

  return (
    <div className="habit-ratio">
      <h3 className="habit-ratio__title">Habits</h3>
      <ul className="habit-ratio__list">
        {PERIODS.map((period) => {
          const days = periodDayKeys(period.id);
          const dayset = new Set(days);
          const done = checkedDates.filter((d) => dayset.has(d)).length;
          const possible = habits.length * days.length;
          const percent = possible ? (done / possible) * 100 : 0;

          return (
            <li key={period.id} className="habit-ratio__row">
              <span className="habit-ratio__label">{period.label}</span>
              <span className="habit-ratio__track">
                <span
                  className="habit-ratio__fill"
                  style={{ width: `${percent}%` }}
                />
              </span>
              <span className="habit-ratio__value">
                {done}
                <span className="habit-ratio__of">/{possible}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default HabitRatio;
