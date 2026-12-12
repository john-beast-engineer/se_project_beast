import { LEVELS } from "./xp.js";

/* Per browser, like the tour. XP itself is still never stored — it is
   counted off completion records every time. What is stored here is
   only the answer to "which tier has this person already been shown",
   which is genuinely not computable from the records: the data says
   what they have earned, not what they have seen. */
const LAST_SEEN_TIER_KEY = "beast.lastSeenTier";

function read() {
  try {
    return window.localStorage.getItem(LAST_SEEN_TIER_KEY);
  } catch {
    return null;
  }
}

function write(id) {
  try {
    window.localStorage.setItem(LAST_SEEN_TIER_KEY, id);
  } catch {
    /* private mode or a full disk — worst case the celebration
       replays once, which is a far better failure than a crash */
  }
}

const indexOfTier = (id) => LEVELS.findIndex((level) => level.id === id);

/* Records the tier the user is on and returns the tier to celebrate,
   or null. Call this only once the real counts are in. Called against
   an empty dashboard it would read tier 0 for everybody and then
   "promote" every returning user back to their own tier on the next
   render, which is how this feature usually ships broken.

   First run never celebrates. Someone who already has 1,400 XP when
   this ships has not just earned Relentless Rhino; they have had it
   for weeks, and congratulating them for it is a lie. Their current
   tier is recorded silently and the next real one lands properly. */
export function recordTierAndDetectPromotion(currentTierId) {
  const current = indexOfTier(currentTierId);
  if (current < 0) return null;

  const previousId = read();
  write(currentTierId);

  if (previousId === null) return null;
  if (previousId === currentTierId) return null;

  const previous = indexOfTier(previousId);
  if (previous < 0) return null;

  /* Only upward. XP can fall when a completion record is deleted, and
     sliding back down a tier is not a moment anyone wants marked. */
  return current > previous ? LEVELS[current] : null;
}

export { LAST_SEEN_TIER_KEY };
