import { BRAND } from "../config/brand.js"; // NEW

export const XP_PER_WORKOUT = 50;
export const XP_PER_WELLNESS = 20;
/* Deliberately small. A habit is one daily tick, so at four habits
   that is 4 a day: enough to reward showing up without letting the
   cheapest action outrun a 50-point workout. The thresholds were
   calculated off workouts and wellness, so this nudges the pace
   rather than rewriting it. */
export const XP_PER_HABIT = 1;

/* A habit you called non-negotiable is worth more when you keep it.

   Without this, marking a habit Required is pure cost: it can only
   hold a tier back, never move one forward, which is a strange thing
   to ask somebody to volunteer for. Three keeps four required dailies
   at 84 a week, near the 100 of two workouts, so discipline and
   training end up worth roughly the same and neither makes the other
   pointless. */
export const XP_PER_REQUIRED_HABIT = 3;

/* Weighted total for a set of check-ins.

   The weighting uses each habit's current Required setting, applied to
   all of its past ticks, which is the same rule the tier gate replays
   by. Marking a habit Required therefore pays out across its whole
   history rather than only from today, and un-marking it gives that
   back. Scoring every tick by whatever the setting happened to be on
   the day would need the setting versioned, and would mean two
   identical weeks scoring differently for reasons nobody can see. */
export function habitPointsFor(habits = [], checkins = []) {
  const requiredIds = new Set(
    habits.filter((h) => h.required).map((h) => String(h._id)),
  );
  return checkins.reduce(
    (sum, checkin) =>
      sum +
      (requiredIds.has(String(checkin.habitId))
        ? XP_PER_REQUIRED_HABIT
        : XP_PER_HABIT),
    0,
  );
}

// Tier data now comes from the brand config. The math below is brand-agnostic.
export const LEVELS = BRAND.tiers; // NEW

/* habitPoints is already weighted, not a raw count: see
   habitPointsFor above. A plain tick count still gives the right
   answer when nothing is marked Required, since those are worth one
   each. */
export function calculateXp(
  completedWorkoutCount,
  wellnessCompletionCount,
  habitPoints = 0,
) {
  return (
    completedWorkoutCount * XP_PER_WORKOUT +
    wellnessCompletionCount * XP_PER_WELLNESS +
    habitPoints
  );
}

export function getLevel(xp) {
  // highest level whose threshold we've passed
  return [...LEVELS].reverse().find((level) => xp >= level.threshold);
}

export function getProgress(xp) {
  const level = getLevel(xp);
  const index = LEVELS.findIndex((l) => l.id === level.id);
  const next = LEVELS[index + 1];

  if (!next) {
    // top tier — no next level, bar stays full
    return { level, next: null, current: xp, max: xp, percent: 100 };
  }

  const current = xp - level.threshold;
  const max = next.threshold - level.threshold;
  return { level, next, current, max, percent: (current / max) * 100 };
}

export function formatDuration(totalSeconds) {
  if (totalSeconds == null) return "—";
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
