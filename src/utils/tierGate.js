import { LEVELS, categoryXp, getLevelByCategories } from "./xp.js";
import { makeComplianceChecker } from "./habitCompliance.js";
import { toDateKey, dayKeysBetween } from "./dates.js";

/* Rank is capped here until the user's required habits are on track.
   Wolverine and Wolf are ungated: someone brand new has to be able to
   feel the thing move before it starts asking anything of them. */
export const GATE_AFTER_TIER_ID = "wolf";

const tierIndex = (id) => LEVELS.findIndex((level) => level.id === id);
const CAP_INDEX = tierIndex(GATE_AFTER_TIER_ID);

const onOrBefore = (records, key, field) =>
  records.filter((r) => toDateKey(new Date(r[field])) <= key).length;

/* The tier the user actually holds, as opposed to the one their XP
   alone would buy.

   Once a tier has been granted it is kept. Falling off your habits
   blocks the next rank; it does not take back one already earned. So
   the question is not "are they compliant now" but "was there ever a
   day when they had the XP and were on track", and that is answered
   by replaying the history rather than by storing a flag. Every
   record involved is already dated, so the answer is derived like
   everything else here.

   One consequence worth knowing: the replay uses each habit's current
   setting. Marking a habit required today means the whole of history
   is re-judged by that standard, so a user who has never tracked it
   will be held at Wolf until they put a clean window together. That
   is the intended reading of "required" rather than a side effect. */
export function getGrantedLevel({
  workoutCompletions = [],
  wellnessCompletions = [],
  habits = [],
  habitCheckins = [],
  today = toDateKey(),
}) {
  const earned = getLevelByCategories(
    categoryXp({
      workoutCount: workoutCompletions.length,
      wellnessCount: wellnessCompletions.length,
      habits,
      habitCheckins,
    }),
  );
  const earnedIndex = tierIndex(earned.id);

  /* Nothing above the cap is in reach yet, so there is nothing to
     gate and no reason to walk the history. */
  if (earnedIndex <= CAP_INDEX) return earned;

  const isCompliant = makeComplianceChecker(habits, habitCheckins);

  const dated = [
    ...workoutCompletions.map((c) => toDateKey(new Date(c.completedAt))),
    ...wellnessCompletions.map((c) => toDateKey(new Date(c.completedAt))),
    ...habitCheckins.map((c) => c.date),
  ].filter(Boolean);

  if (dated.length === 0) return LEVELS[Math.min(earnedIndex, CAP_INDEX)];

  const start = dated.reduce((a, b) => (a < b ? a : b));
  let best = 0;

  dayKeysBetween(start, today).forEach((key) => {
    const earnedThatDay = tierIndex(
      getLevelByCategories(
        categoryXp({
          workoutCount: onOrBefore(workoutCompletions, key, "completedAt"),
          wellnessCount: onOrBefore(wellnessCompletions, key, "completedAt"),
          habits,
          habitCheckins: habitCheckins.filter((c) => c.date <= key),
        }),
      ).id,
    );
    const granted = isCompliant(key)
      ? earnedThatDay
      : Math.min(earnedThatDay, CAP_INDEX);
    if (granted > best) best = granted;
  });

  return LEVELS[best];
}

/* What to tell someone who has the XP for the next tier but is being
   held. Returns null when nothing is being withheld. */
export function getHeldBack({
  grantedLevel,
  workoutCompletions = [],
  wellnessCompletions = [],
  habits = [],
  habitCheckins = [],
}) {
  const earned = getLevelByCategories(
    categoryXp({
      workoutCount: workoutCompletions.length,
      wellnessCount: wellnessCompletions.length,
      habits,
      habitCheckins,
    }),
  );
  if (tierIndex(earned.id) <= tierIndex(grantedLevel.id)) return null;
  return earned;
}
