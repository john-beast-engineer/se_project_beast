import { useState, useEffect, useMemo } from "react";
import HabitIcon from "../HabitIcon/HabitIcon.jsx";
import {
  requiredHabitStatus,
  COMPLIANCE_WINDOW_DAYS,
} from "../../utils/habitCompliance.js";
import { GATE_AFTER_TIER_ID } from "../../utils/tierGate.js";
import { BRAND } from "../../config/brand.js";
import { XP_PER_HABIT, XP_PER_REQUIRED_HABIT } from "../../utils/xp.js";
import {
  HABIT_ICON_KEYS,
  PICKER_PREVIEW_COUNT,
} from "../../utils/habitIcons.js";
import {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  getHabitCheckins,
  toggleHabitCheckin,
} from "../../utils/storage.js";
import {
  lastNDayKeys,
  windowEndingAt,
  weekdayInitial,
  streakFrom,
} from "../../utils/dates.js";
import "./Habits.css";

const STRIP_DAYS = 7;

const CADENCE_OPTIONS = [
  { value: 7, label: "Every day" },
  { value: 6, label: "6 days a week" },
  { value: 5, label: "5 days a week" },
  { value: 4, label: "4 days a week" },
  { value: 3, label: "3 days a week" },
  { value: 2, label: "2 days a week" },
  { value: 1, label: "Once a week" },
];

function Habits({ onBuildHabits }) {
  const [habits, setHabits] = useState([]);
  /* Tracked properly rather than inferred from an empty list. Habits
     are optional, so having none is a real and permanent state, and
     reading it as "still loading" left those users watching a spinner
     message that would never resolve. */
  const [isLoadingHabits, setIsLoadingHabits] = useState(true);
  const [checkins, setCheckins] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("star");
  const [iconsExpanded, setIconsExpanded] = useState(false);

  /* The picker opens showing a handful and hides the rest behind
     "+N". Whether the rest are showing is derived rather than
     synced: if the chosen icon lives in the tail, the tail is open,
     full stop. Pushing that into an effect would mean a render where
     the active icon is not on screen, and the picker would look like
     it had forgotten the selection. */
  const previewKeys = HABIT_ICON_KEYS.slice(0, PICKER_PREVIEW_COUNT);
  const showAllIcons = iconsExpanded || !previewKeys.includes(newIcon);
  const shownIconKeys = showAllIcons ? HABIT_ICON_KEYS : previewKeys;
  const hiddenIconCount = HABIT_ICON_KEYS.length - previewKeys.length;
  /* No collapse control while the chosen icon is one of the hidden
     ones: the only thing it could do is take the active icon off
     screen, so the honest move is not to offer it. */
  const showIconToggle =
    hiddenIconCount > 0 && (!showAllIcons || previewKeys.includes(newIcon));
  const [newRequired, setNewRequired] = useState(false);
  const [newTimesPerWeek, setNewTimesPerWeek] = useState(7);

  const days = useMemo(() => lastNDayKeys(STRIP_DAYS), []);
  const today = days[days.length - 1];

  useEffect(() => {
    getHabits()
      .then(setHabits)
      .catch(console.error)
      .finally(() => setIsLoadingHabits(false));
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

    createHabit({
      name: newName.trim(),
      icon: newIcon,
      required: newRequired,
      timesPerWeek: newTimesPerWeek,
    })
      .then((habit) => {
        setHabits((current) => [...current, habit]);
        setNewName("");
        setNewIcon("star");
        setIconsExpanded(false);
        setNewRequired(false);
        setNewTimesPerWeek(7);
        setIsAdding(false);
      })
      .catch(console.error);
  };

  /* Optimistic, like the ticks. A habit's standard is something people
     adjust while looking at the row, and waiting on a cold Render
     instance to redraw a toggle makes it feel broken. */
  const handlePatch = (habit, updates) => {
    setHabits((current) =>
      current.map((h) => (h._id === habit._id ? { ...h, ...updates } : h)),
    );
    updateHabit(habit._id, updates).catch(() => {
      setHabits((current) =>
        current.map((h) => (h._id === habit._id ? habit : h)),
      );
    });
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

  const complianceWindow = useMemo(
    () => windowEndingAt(today, COMPLIANCE_WINDOW_DAYS),
    [today],
  );
  const requiredStatus = requiredHabitStatus(habits, checkins, today);
  const offTrack = requiredStatus.filter((s) => !s.onTrack);

  const gateIndex = BRAND.tiers.findIndex((t) => t.id === GATE_AFTER_TIER_ID);
  const gateTier = BRAND.tiers[gateIndex];
  const firstGatedTier = BRAND.tiers[gateIndex + 1];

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
            {isLoadingHabits
              ? "Loading your habits…"
              : habits.length === 0
                ? "Nothing tracked yet, and that's allowed."
                : doneToday === habits.length
                  ? `All ${habits.length} kept. That's the day.`
                  : `${habits.length - doneToday} left today.`}
          </p>
        </div>
      </header>

      {/* Stated plainly on the page where the decision is made. A gate
          the user discovers only by being stuck behind it reads as a
          bug, however well it is explained somewhere else. */}
      {requiredStatus.length === 0 ? (
        <p className="habits__gate">
          Add new activities that you&apos;d like to become habits. A{" "}
          <strong>Required</strong> habit is worth {XP_PER_REQUIRED_HABIT}{" "}
          {BRAND.pointsLabel} instead of {XP_PER_HABIT}, but like Workouts and
          Wellness it can keep you from ranking up if you don&apos;t do it.
        </p>
      ) : offTrack.length === 0 ? (
        <p className="habits__gate habits__gate_on">
          Every required habit is on track.{" "}
          {firstGatedTier ? `${firstGatedTier.name} and above are open.` : ""}
        </p>
      ) : (
        <p className="habits__gate habits__gate_off">
          {offTrack.length === 1
            ? `${offTrack[0].habit.name} is behind.`
            : `${offTrack.length} required habits are behind.`}{" "}
          {firstGatedTier ? `${firstGatedTier.name} and above stay locked` : "Higher tiers stay locked"}{" "}
          until each one hits its target over {COMPLIANCE_WINDOW_DAYS} days.
        </p>
      )}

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
          const target = habit.timesPerWeek ?? 7;
          /* Counted over the same trailing seven days the tier gate
             uses, so the number on the chip is the number that
             decides whether rank is held. */
          const kept = complianceWindow.filter((day) =>
            habitKeys.includes(day),
          ).length;
          const onTrack = kept >= target;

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
                <span className="habit-row__meta">
                  <span className="habit-row__streak">
                    {streak > 0
                      ? `${streak} day${streak === 1 ? "" : "s"} running`
                      : "Not started"}
                  </span>

                  {/* Tappable rather than hidden behind an edit mode.
                      Deciding a habit is non-negotiable is the whole
                      point of the feature, so it is one tap from the
                      row it applies to. */}
                  <button
                    type="button"
                    className={`habit-row__required ${
                      habit.required ? "habit-row__required_on" : ""
                    } ${
                      habit.required && !onTrack ? "habit-row__required_off-track" : ""
                    }`}
                    aria-pressed={Boolean(habit.required)}
                    onClick={() =>
                      handlePatch(habit, { required: !habit.required })
                    }
                  >
                    {habit.required ? `Required · ${kept}/${target}` : "Optional"}
                  </button>

                  {habit.required && (
                    <select
                      className="habit-row__cadence"
                      value={target}
                      aria-label={`How often ${habit.name} is required`}
                      onChange={(e) =>
                        handlePatch(habit, {
                          timesPerWeek: Number(e.target.value),
                        })
                      }
                    >
                      {CADENCE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}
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
            {shownIconKeys.map((key) => (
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
          {showIconToggle && (
            <button
              type="button"
              className="habits__icon-more"
              aria-expanded={showAllIcons}
              onClick={() => setIconsExpanded((v) => !v)}
            >
              {showAllIcons ? "Show fewer" : `Show ${hiddenIconCount} more`}
            </button>
          )}
          <label className="habits__required-field">
            <input
              type="checkbox"
              checked={newRequired}
              onChange={(e) => setNewRequired(e.target.checked)}
            />
            <span>
              Required
              <span className="habits__required-hint">
                Must be kept to rank past {gateTier.name}
              </span>
            </span>
          </label>

          {newRequired && (
            <select
              className="habits__cadence-field"
              value={newTimesPerWeek}
              aria-label="How often this habit is required"
              onChange={(e) => setNewTimesPerWeek(Number(e.target.value))}
            >
              {CADENCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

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

      {/* Offered here rather than only buried in Profile, because this
          is the page you are on when you do not know what to track.
          Louder with an empty list, where it is the answer to the
          blank screen, and quiet once there is something on it. */}
      {onBuildHabits && !isAdding && (
        <div
          className={`habits__suggest ${
            habits.length === 0 ? "habits__suggest_empty" : ""
          }`}
        >
          <p className="habits__suggest-note">
            {habits.length === 0
              ? "Not sure what to track? Answer a few questions about what you're finding hard and I'll suggest some."
              : "Things changed? Answer a few questions and I'll suggest habits for what's hard now."}
          </p>
          <button
            className="habits__suggest-btn"
            type="button"
            onClick={onBuildHabits}
          >
            Suggest habits for me
          </button>
        </div>
      )}
    </main>
  );
}

export default Habits;
