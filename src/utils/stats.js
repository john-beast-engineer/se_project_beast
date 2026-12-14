import { toDateKey, streakFrom } from "./dates.js";

/* The career numbers on the card — the ones that are about showing up
   rather than about ranking. They deliberately do not feed the tier
   maths: nothing here can move somebody up a level, so counting a day
   generously costs nothing. */

/** Every day key on which the user logged anything at all. */
function activeDayKeys({
  workoutCompletions = [],
  wellnessCompletions = [],
  habitCheckins = [],
}) {
  return new Set([
    ...workoutCompletions.map((c) => toDateKey(new Date(c.completedAt))),
    ...wellnessCompletions.map((c) => toDateKey(new Date(c.completedAt))),
    ...habitCheckins.map((c) => c.date),
  ]);
}

/**
 * sessions   — workouts and wellness runs logged, all time.
 * daysActive — distinct days with any activity on them.
 * streak     — consecutive active days up to today.
 *
 * The streak counts any activity rather than habit compliance, so it
 * still means something for somebody who tracks no habits, and it
 * does not reset at midnight before the day has had a chance: a day
 * with nothing in it yet is skipped rather than breaking the run.
 */
export function cardStats({
  workoutCompletions = [],
  wellnessCompletions = [],
  habitCheckins = [],
} = {}) {
  const days = activeDayKeys({
    workoutCompletions,
    wellnessCompletions,
    habitCheckins,
  });

  return {
    sessions: workoutCompletions.length + wellnessCompletions.length,
    daysActive: days.size,
    streak: streakFrom(days),
  };
}
