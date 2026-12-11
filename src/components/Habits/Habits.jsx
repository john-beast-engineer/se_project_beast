import { useState, useEffect, useMemo } from "react";
import HabitIcon from "../HabitIcon/HabitIcon.jsx";
import { HABIT_ICON_KEYS } from "../../utils/habitIcons.js";
import {
  getHabits,
  createHabit,
  deleteHabit,
  getHabitCheckins,
  toggleHabitCheckin,
} from "../../utils/storage.js";
import {
  lastNDayKeys,
  weekdayInitial,
  streakFrom,
} from "../../utils/dates.js";
import "./Habits.css";

const STRIP_DAYS = 7;

function Habits() {
  const [habits, setHabits] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("star");

  const days = useMemo(() => lastNDayKeys(STRIP_DAYS), []);
  const today = days[days.length - 1];

  useEffect(() => {
    getHabits().then(setHabits).catch(console.error);
    getHabitCheckins(days[0], today).then(setCheckins).catch(console.error);
  }, [days, today]);

  /* A set of "habitId|date" keys — membership is the only question
     asked of this data, and asking it once per dot means 7 lookups per
     habit per render. */
  const checked = useMemo(
    () => new Set(checkins.map((c) => `${c.habitId}|${c.date}`)),
    [checkins],
  );

  const isChecked = (habitId, date) => checked.has(`${habitId}|${date}`);

  /* Updates local state first and reconciles against the server's
     answer, so a tap registers instantly instead of after a round trip
     — which on a cold Render instance can be most of a minute. */
  const handleToggle = (habitId, date) => {
    const wasChecked = isChecked(habitId, date);

    setCheckins((current) =>
      wasChecked
        ? current.filter((c) => !(c.habitId === habitId && c.date === date))
        : [...current, { habitId, date, _id: `pending-${habitId}-${date}` }],
    );

    toggleHabitCheckin(habitId, date)
      .then((result) => {
        setCheckins((current) => {
          const without = current.filter(
            (c) => !(c.habitId === habitId && c.date === date),
          );
          return result.checked
            ? [...without, { habitId, date, _id: result._id }]
            : without;
        });
      })
      .catch((err) => {
        console.error(err);
        /* Put it back the way it was — the tap didn't land. */
        setCheckins((current) =>
          wasChecked
            ? [...current, { habitId, date, _id: `restored-${date}` }]
            : current.filter(
                (c) => !(c.habitId === habitId && c.date === date),
              ),
        );
      });
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    createHabit({ name: newName.trim(), icon: newIcon })
      .then((habit) => {
        setHabits((current) => [...current, habit]);
        setNewName("");
        setNewIcon("star");
        setIsAdding(false);
      })
      .catch(console.error);
  };

  const handleDelete = (habit) => {
    if (!window.confirm(`Delete "${habit.name}" and its history?`)) return;

    deleteHabit(habit._id)
      .then(() => {
        setHabits((current) => current.filter((h) => h._id !== habit._id));
        setCheckins((current) =>
          current.filter((c) => c.habitId !== habit._id),
        );
      })
      .catch(console.error);
  };

  const doneToday = habits.filter((h) => isChecked(h._id, today)).length;
  const ringPercent = habits.length
    ? Math.round((doneToday / habits.length) * 100)
    : 0;

  return (
    <main className="habits">
      <header className="habits__header">
        <div className="habits__ring-wrap">
          <svg className="habits__ring" viewBox="0 0 120 120" aria-hidden="true">
            <circle className="habits__ring-track" cx="60" cy="60" r="52" />
            <circle
              className="habits__ring-fill"
              cx="60"
              cy="60"
              r="52"
              style={{
                strokeDasharray: 2 * Math.PI * 52,
                strokeDashoffset: 2 * Math.PI * 52 * (1 - ringPercent / 100),
              }}
            />
          </svg>
          <div className="habits__ring-center">
            <span className="habits__ring-value">
              {doneToday}/{habits.length}
            </span>
            <span className="habits__ring-label">today</span>
          </div>
        </div>

        <div className="habits__intro">
          <h2 className="habits__title">Daily habits</h2>
          <p className="habits__sub">
            {habits.length === 0
              ? "Loading your habits…"
              : doneToday === habits.length
                ? "All four kept. That's the day."
                : `${habits.length - doneToday} left today.`}
          </p>
        </div>
      </header>

      <div className="habits__strip-header" aria-hidden="true">
        <span className="habits__strip-spacer" />
        {days.map((day) => (
          <span key={day} className="habits__strip-day">
            {weekdayInitial(day)}
          </span>
        ))}
        <span className="habits__strip-spacer" />
      </div>

      <ul className="habits__list">
        {habits.map((habit) => {
          const habitKeys = checkins
            .filter((c) => c.habitId === habit._id)
            .map((c) => c.date);
          const streak = streakFrom(habitKeys);
          const todayDone = isChecked(habit._id, today);

          return (
            <li
              key={habit._id}
              className={`habit-row ${todayDone ? "habit-row_done" : ""}`}
            >
              <span className="habit-row__icon">
                <HabitIcon name={habit.icon} />
              </span>

              <span className="habit-row__text">
                <span className="habit-row__name">{habit.name}</span>
                <span className="habit-row__streak">
                  {streak > 0
                    ? `${streak} day${streak === 1 ? "" : "s"} running`
                    : "Not started"}
                </span>
              </span>

              <span className="habit-row__dots">
                {days.map((day) => {
                  const on = isChecked(habit._id, day);
                  const isToday = day === today;
                  return (
                    <button
                      key={day}
                      type="button"
                      className={`habit-dot ${on ? "habit-dot_on" : ""} ${
                        isToday ? "habit-dot_today" : ""
                      }`}
                      aria-pressed={on}
                      aria-label={`${habit.name} on ${day}`}
                      onClick={() => handleToggle(habit._id, day)}
                    />
                  );
                })}
              </span>

              <button
                className="habit-row__delete"
                type="button"
                aria-label={`Delete ${habit.name}`}
                onClick={() => handleDelete(habit)}
              >
                ×
              </button>
            </li>
          );
        })}
      </ul>

      {isAdding ? (
        <form className="habits__form" onSubmit={handleCreate}>
          <input
            className="habits__input"
            type="text"
            placeholder="New habit"
            value={newName}
            maxLength={60}
            onChange={(e) => setNewName(e.target.value)}
            autoFocus
          />
          <div className="habits__icon-picker">
            {HABIT_ICON_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`habits__icon-option ${
                  newIcon === key ? "habits__icon-option_active" : ""
                }`}
                aria-label={key}
                aria-pressed={newIcon === key}
                onClick={() => setNewIcon(key)}
              >
                <HabitIcon name={key} />
              </button>
            ))}
          </div>
          <div className="habits__form-actions">
            <button className="habits__save" type="submit">
              Add habit
            </button>
            <button
              className="habits__cancel"
              type="button"
              onClick={() => setIsAdding(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          className="habits__add"
          type="button"
          onClick={() => setIsAdding(true)}
        >
          + New habit
        </button>
      )}
    </main>
  );
}

export default Habits;
