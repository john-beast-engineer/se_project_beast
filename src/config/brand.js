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
  /* Each tier is one four-week block of the ninety day programme, and
     every block asks the same of you: eight workouts, seven wellness
     sessions, seventy habit points.

     needs is a quota per category, and it does two jobs at once.
     Points past a quota stop counting, so no amount of one thing
     carries you; and every quota has to be filled, so you cannot skip
     a pillar. A habit-only grinder stalls at seventy however many
     boxes they tick.

     The totals are sized at the minimum pace of two workouts a week,
     which is why four weeks is the floor rather than the schedule.
     Train four times a week and the same block closes in two. */
  tiers: [
    {
      id: "wolverine",
      name: "Persistent Wolverine",
      threshold: 0,
      needs: { workouts: 0, wellness: 0, habits: 0 },
      image: wolverine,
    },
    {
      id: "wolf",
      name: "Resilient Wolf",
      threshold: 610,
      needs: { workouts: 400, wellness: 140, habits: 70 },
      image: wolf,
    },
    {
      id: "rhino",
      name: "Relentless Rhino",
      threshold: 1220,
      needs: { workouts: 800, wellness: 280, habits: 140 },
      image: rhino,
    },
    {
      id: "elephant",
      name: "Apex Elephant",
      threshold: 1830,
      needs: { workouts: 1200, wellness: 420, habits: 210 },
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
