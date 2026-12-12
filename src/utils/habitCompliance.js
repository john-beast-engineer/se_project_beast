import { windowEndingAt, toDateKey } from "./dates.js";

/* A habit is judged over any seven days, not over the calendar week.

   A calendar week makes the same standard trivial on Monday and
   brutal on Sunday: tick once on Monday morning and a "3 times a
   week" habit is already satisfied for the next six days, while a
   daily habit is one bad Saturday away from an unrecoverable week.
   A trailing window asks the same question every day. */
export const COMPLIANCE_WINDOW_DAYS = 7;

/* Check-ins keyed by habit so the replay below is a set lookup per
   day rather than a scan of every tick the user has ever made. */
function indexCheckins(checkins) {
  const byHabit = new Map();
  checkins.forEach((checkin) => {
    const id = String(checkin.habitId);
    if (!byHabit.has(id)) byHabit.set(id, new Set());
    byHabit.get(id).add(checkin.date);
  });
  return byHabit;
}

function keptInWindow(index, habitId, windowKeys) {
  const days = index.get(String(habitId));
  if (!days) return 0;
  return windowKeys.reduce((n, key) => n + (days.has(key) ? 1 : 0), 0);
}

/* How each required habit is doing as of `onKey`. */
export function requiredHabitStatus(habits, checkins, onKey = toDateKey()) {
  const index = indexCheckins(checkins);
  const windowKeys = windowEndingAt(onKey, COMPLIANCE_WINDOW_DAYS);

  return habits
    .filter((habit) => habit.required)
    .map((habit) => {
      const target = habit.timesPerWeek ?? 7;
      const kept = keptInWindow(index, habit._id, windowKeys);
      return { habit, kept, target, onTrack: kept >= target };
    });
}

/* True when every required habit has hit its target in the window.

   A user with no required habits is compliant. That is deliberate:
   the gate is something they opt into by naming a habit
   non-negotiable, and an empty list means they have not named one
   yet, not that they have failed. */
export function isCompliantOn(habits, checkins, onKey) {
  const required = habits.filter((habit) => habit.required);
  if (required.length === 0) return true;

  const index = indexCheckins(checkins);
  const windowKeys = windowEndingAt(onKey, COMPLIANCE_WINDOW_DAYS);

  return required.every(
    (habit) => keptInWindow(index, habit._id, windowKeys) >= (habit.timesPerWeek ?? 7),
  );
}

/* Shared by the replay, which asks this question once per day and
   would otherwise rebuild the index every time. */
export function makeComplianceChecker(habits, checkins) {
  const required = habits.filter((habit) => habit.required);
  if (required.length === 0) return () => true;

  const index = indexCheckins(checkins);
  return (onKey) => {
    const windowKeys = windowEndingAt(onKey, COMPLIANCE_WINDOW_DAYS);
    return required.every(
      (habit) =>
        keptInWindow(index, habit._id, windowKeys) >= (habit.timesPerWeek ?? 7),
    );
  };
}
