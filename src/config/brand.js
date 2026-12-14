import wolverine from "../assets/wolverine.png";
import wolf from "../assets/Wolf.png"; // NOTE: capital W — matches the file on disk
import rhino from "../assets/rhino.png";
import elephant from "../assets/elephant.png";
import logoImage from "../assets/logo.png";

/**
 * Every brand-dependent value in the app. Components read from here instead of
 * hardcoding names, art, or copy — which is what makes the two repos diffable.
 */
export const BRAND = {
  id: "beast",
  name: "BeTheBeast",
  documentTitle: "BeTheBeast",

  // image = the logo art. wordmark = typed text under it, or null when the
  // art already contains the words (BeTheBeast's paw logo does).
  logo: { image: logoImage, alt: "BeTheBeast Logo", wordmark: null },

  pointsLabel: "XP",
  /* Each tier is one four-week block of the ninety day programme.

     workouts and wellness carry hard minimums because they are the
     training itself, and nothing should let somebody skip them.
     Habits carry none. Someone who does not want to track water or a
     bedtime should not be blocked by a tab they never asked for.

     The minimums fall short of the threshold on purpose, and that gap
     is the whole mechanism. Habit points fill it, so keeping habits
     closes a level at the four-week floor of two workouts a week.
     Ignore habits and the same gap closes with two more workouts or
     four more wellness sessions. Habits make it faster; they are
     never the toll.

     Credit is capped at the gap, so habits can accelerate a level but
     can never carry somebody past a person who actually trained. */
  tiers: [
    {
      id: "wolverine",
      name: "Persistent Wolverine",
      phase: "Stabilization",
      beast: "Pound for pound the most stubborn animal in North America. A wolverine will drive a bear off a kill. It does not win on size. It wins by refusing to leave.",
      asks: "Pouring the foundation. Planks, bird dogs, single-leg work: restoring balance, posture and control before you add load. For most people this phase feels too easy, and that is exactly why it gets skipped, and why their shoulder hurts six weeks later. Build the floor first.",
      threshold: 0,
      needs: { workouts: 0, wellness: 0 },
      image: wolverine,
    },
    {
      id: "wolf",
      name: "Resilient Wolf",
      phase: "Strength endurance",
      beast: "A wolf does not out-sprint what it hunts. It stays on the trail until the trail gives up. Resilience, not a single burst.",
      asks: "Building the frame. Now that you move well, load and volume go on top: lunges, slow push-ups, assisted pull-ups, light swings. The work here is holding good form while you tire, which is the skill that keeps you training for years instead of weeks.",
      threshold: 610,
      needs: { workouts: 400, wellness: 140 },
      image: wolf,
    },
    {
      id: "rhino",
      name: "Relentless Rhino",
      phase: "Maximal power",
      beast: "Two tons that reaches thirty miles an hour. Nothing about a rhino is subtle. It is force arriving faster than you expected.",
      asks: "Wiring the beast. Strength is nothing without speed, so this phase is about expressing force quickly: slams, jumps, explosive push-ups. Reps stay low, three to six, and every one is done with intent. You stop when the speed drops, not when you are tired.",
      threshold: 1220,
      needs: { workouts: 800, wellness: 280 },
      image: rhino,
    },
    {
      id: "elephant",
      name: "Apex Elephant",
      phase: "Peak performance",
      beast: "Full grown, nothing on earth hunts it. The elephant is not the fastest or the fiercest. It is simply beyond challenge, and it got there by lasting.",
      asks: "The apex. Everything integrates: stability, strength, power and endurance in the same session. You are not exercising at this point, you are performing, and the test is not the gym. It is the race, the mat, the hike, the Saturday with your kids.",
      threshold: 1830,
      needs: { workouts: 1200, wellness: 420 },
      image: elephant,
    },
  ],

  copy: {
    completedWorkoutsHeading: "Completed workouts",
    completedWellnessHeading: "Completed wellness",
    loginToTrackWorkouts: "Log in to track your conquered workouts.",
    noWorkoutsYet: "No workouts conquered yet.",
    loginToTrackWellness: "Log in to track your wellness practice.",
    noWellnessYet: "No activities completed yet.",
  },
};

export function applyBrand() {
  document.title = BRAND.documentTitle;
}
