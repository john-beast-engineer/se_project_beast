/* What somebody says they struggle with, and the habit that answers it.

   Deliberately not a PAR-Q. That is a medical screen whose only
   output is whether to get clearance before training, and it says
   nothing about habits. This asks a different question, carries no
   health disclosure, and exists only to propose a starting set.

   Every proposal is shown before anything is created, and every one
   can be dropped or edited afterwards. The survey suggests; the
   person decides.

   Each habit is phrased as the action, not the problem. "Lights out
   by eleven" is something you can do tonight. "Fix your sleep" is a
   verdict. */
/* Grouped because the list is long enough that an ungrouped column
   of fourteen things you are failing at is hard to read and harder to
   face. Headings let somebody find their own area and skip the rest. */
export const STRUGGLE_GROUPS = [
  { id: "food", label: "Food" },
  { id: "rest", label: "Rest and energy" },
  { id: "head", label: "Head" },
  { id: "time", label: "Time and focus" },
  { id: "people", label: "People" },
];

export const STRUGGLES = [
  {
    id: "sleep",
    group: "rest",
    prompt: "I stay up too late",
    habit: { name: "Lights out by eleven", icon: "bedtime", timesPerWeek: 7 },
  },
  {
    id: "water",
    group: "food",
    prompt: "I don't drink enough water",
    /* Eight cups, matching the wellness plan's own "8+" rather than
       the book's half-your-body-weight-in-ounces. The plus is doing
       work: this is the floor a beginner starts at, and the book's
       number is where a client lands later. One target on screen. */
    habit: { name: "Drink 8+ cups of water", icon: "water", timesPerWeek: 7 },
  },
  {
    id: "moving",
    group: "rest",
    prompt: "I go days without moving",
    habit: { name: "Move something today", icon: "exercise", timesPerWeek: 7 },
  },
  {
    id: "head",
    group: "head",
    prompt: "My head is loud and I never get it out",
    habit: { name: "Write it down", icon: "journal", timesPerWeek: 7 },
  },
  {
    id: "screens",
    group: "time",
    prompt: "I lose hours to my phone or the computer",
    /* Five, not seven. A screen habit kept every single day is the
       one people quit first, and a standard nobody meets teaches
       them the tracker is noise. */
    habit: { name: "Screen off an hour before bed", icon: "computer", timesPerWeek: 5 },
  },
  {
    id: "gaming",
    group: "time",
    prompt: "I game when I should be doing something else",
    habit: { name: "Work first, then play", icon: "gaming", timesPerWeek: 5 },
  },
  {
    id: "family",
    group: "people",
    prompt: "I'm around my family but not really there",
    habit: { name: "Phone down, time with the kids", icon: "family", timesPerWeek: 7 },
  },
  {
    id: "partner",
    group: "people",
    prompt: "My partner gets whatever is left of me",
    habit: { name: "Real time with my partner", icon: "wife", timesPerWeek: 3 },
  },
  {
    id: "outside",
    group: "rest",
    prompt: "I barely get outside",
    habit: { name: "Get outside", icon: "sun", timesPerWeek: 5 },
  },
  {
    id: "food",
    group: "food",
    prompt: "I eat whatever is quickest",
    habit: { name: "One meal I actually made", icon: "leaf", timesPerWeek: 5 },
  },
  {
    id: "protein",
    group: "food",
    prompt: "I skip protein or just eat whatever is quick",
    habit: { name: "Protein at every meal", icon: "leaf", timesPerWeek: 7 },
  },
  {
    id: "veg",
    group: "food",
    prompt: "Vegetables barely make it onto my plate",
    habit: { name: "Half the plate veg or fruit", icon: "leaf", timesPerWeek: 7 },
  },
  {
    id: "drinks",
    group: "food",
    prompt: "I drink my calories",
    /* Mostly, not always. An absolute would make one beer on a Friday
       a broken streak, which teaches people the tracker is the enemy. */
    habit: { name: "Mostly calorie-free drinks", icon: "water", timesPerWeek: 6 },
  },
  {
    id: "fast",
    group: "food",
    prompt: "I eat fast and end up stuffed",
    habit: { name: "Eat slowly, stop at 80% full", icon: "leaf", timesPerWeek: 7 },
  },
];

/* Capped so the first screen after signing up is not a list of ten
   things you are failing at. Three is enough to work on and few
   enough to keep. */
export const MAX_PICKS = 3;

export function habitsFor(ids) {
  return STRUGGLES.filter((s) => ids.includes(s.id)).map((s) => ({
    ...s.habit,
    struggleId: s.id,
    /* Required by default because the person just named it as the
       thing they struggle with. They can switch any of them off on
       the next screen before a single one is created. */
    required: true,
  }));
}
