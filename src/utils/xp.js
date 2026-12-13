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

/* The headline number. Capped at the top tier's quota in each pillar,
   because points past a quota genuinely do not count and a total that
   kept climbing would say otherwise. */
export function countedXp(cat) {
  return CATEGORIES.reduce(
    (sum, key) => sum + Math.min(cat[key] ?? 0, TOP.needs[key]),
    0,
  );
}

/* The highest tier whose every quota is filled. One short pillar
   holds the rank, however far ahead the other two are. */
export function getLevelByCategories(cat) {
  return [...LEVELS]
    .reverse()
    .find((level) => CATEGORIES.every((key) => (cat[key] ?? 0) >= level.needs[key]));
}

/* Per-pillar progress from the current tier to the next, which is the
   only honest way to draw this: a single bar cannot show "done on
   workouts, short on wellness", and that is the state the quotas
   create. */
export function getCategoryProgress(cat, fromLevel = null) {
  /* fromLevel is the tier actually held, which can be lower than the
     one the quotas have bought when the habit gate is holding it
     back. Without it the bars count toward the tier after the earned
     one, so a dashboard could show a wolf above a bar labelled
     "toward Apex Elephant". */
  const level = fromLevel ?? getLevelByCategories(cat);
  const index = LEVELS.findIndex((l) => l.id === level.id);
  const next = LEVELS[index + 1];

  const categories = CATEGORIES.map((key) => {
    const have = cat[key] ?? 0;
    const from = level.needs[key];
    const to = next ? next.needs[key] : level.needs[key];
    const span = to - from;
    const current = Math.max(0, Math.min(have, to) - from);
    return {
      key,
      label: CATEGORY_LABELS[key],
      current,
      max: span,
      have,
      need: to,
      isFull: have >= to,
      percent: span > 0 ? (current / span) * 100 : 100,
    };
  });

  /* null rather than undefined at the top tier, matching getProgress.
     Two "no next level" values in one module is the kind of thing a
     caller gets right once and wrong the second time. */
  return { level, next: next ?? null, categories };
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
