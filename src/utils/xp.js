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

export const CATEGORIES = ["workouts", "wellness", "habits"];

export const CATEGORY_LABELS = {
  workouts: "Workouts",
  wellness: "Wellness",
  habits: "Habits",
};

const TOP = LEVELS[LEVELS.length - 1];

/* What each pillar is worth, kept apart instead of summed.

   The sum is what the old single threshold compared against, and a
   sum cannot tell "eight workouts and nothing else" from "eight
   workouts, seven sessions and a month of habits". Ranking needs to
   tell those apart, so the three stay separate all the way through. */
export function categoryXp({
  workoutCount = 0,
  wellnessCount = 0,
  habits = [],
  habitCheckins = [],
} = {}) {
  return {
    workouts: workoutCount * XP_PER_WORKOUT,
    wellness: wellnessCount * XP_PER_WELLNESS,
    habits: habitPointsFor(habits, habitCheckins),
  };
}

/* How much of a tier's requirement habit points may cover.

   The minimums plus this gap are the threshold, so habits can close
   a level at the minimum training pace and no further. Beyond the
   gap they stop counting, which is what keeps a tier meaning the
   same amount of training for everyone. */
export function gapFor(level) {
  return Math.max(0, level.threshold - level.needs.workouts - level.needs.wellness);
}

export function habitCreditFor(level, habitXp = 0) {
  return Math.min(habitXp, gapFor(level));
}

/* The headline number, capped the same way so it never promises
   progress the tiers will not honour. */
export function countedXp(cat) {
  return (
    Math.min(cat.workouts ?? 0, TOP.needs.workouts) +
    Math.min(cat.wellness ?? 0, TOP.needs.wellness) +
    habitCreditFor(TOP, cat.habits ?? 0)
  );
}

/* Both minimums met, and the total reached once habits are credited
   up to the gap. The minimums are what stop habits carrying anyone;
   the gap is what lets them help. */
export function qualifiesFor(level, cat) {
  if ((cat.workouts ?? 0) < level.needs.workouts) return false;
  if ((cat.wellness ?? 0) < level.needs.wellness) return false;
  const total =
    (cat.workouts ?? 0) + (cat.wellness ?? 0) + habitCreditFor(level, cat.habits ?? 0);
  return total >= level.threshold;
}

export function getLevelByCategories(cat) {
  return [...LEVELS].reverse().find((level) => qualifiesFor(level, cat));
}

/* Two required bars and one optional one, plus the total.

   Habits are shown as a bar rather than hidden because somebody who
   keeps them should see them working. It is labelled optional
   because somebody who does not should see, just as plainly, that
   they are not being punished for it. */
export function getCategoryProgress(cat, fromLevel = null) {
  const level = fromLevel ?? getLevelByCategories(cat);
  const index = LEVELS.findIndex((l) => l.id === level.id);
  const next = LEVELS[index + 1] ?? null;
  const target = next ?? level;

  const bar = (key, have, from, to, optional = false) => {
    const span = Math.max(0, to - from);
    const current = Math.max(0, Math.min(have, to) - from);
    return {
      key,
      label: CATEGORY_LABELS[key],
      optional,
      current,
      max: span,
      have,
      need: to,
      isFull: have >= to,
      percent: span > 0 ? (current / span) * 100 : 100,
    };
  };

  const credit = habitCreditFor(target, cat.habits ?? 0);
  const total =
    Math.min(cat.workouts ?? 0, target.needs.workouts) +
    Math.min(cat.wellness ?? 0, target.needs.wellness) +
    credit;

  const categories = [
    bar("workouts", cat.workouts ?? 0, level.needs.workouts, target.needs.workouts),
    bar("wellness", cat.wellness ?? 0, level.needs.wellness, target.needs.wellness),
    bar("habits", credit, 0, gapFor(target), true),
  ];

  /* What is still missing if habits are left out of it, so the
     screen can say "or two more workouts" rather than implying the
     habits tab is the only way through. */
  const shortfall = Math.max(0, target.threshold - total);

  return { level, next, categories, total, threshold: target.threshold, shortfall };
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
