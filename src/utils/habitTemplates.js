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
export const STRUGGLES = [
  {
    id: "sleep",
    prompt: "I stay up too late",
    habit: { name: "Lights out by eleven", icon: "bedtime", timesPerWeek: 7 },
  },
  {
    id: "water",
    prompt: "I don't drink enough water",
    habit: { name: "Drink water", icon: "water", timesPerWeek: 7 },
  },
  {
    id: "moving",
    prompt: "I go days without moving",
    habit: { name: "Move something today", icon: "exercise", timesPerWeek: 7 },
  },
  {
    id: "head",
    prompt: "My head is loud and I never get it out",
    habit: { name: "Write it down", icon: "journal", timesPerWeek: 7 },
  },
  {
    id: "screens",
    prompt: "I lose hours to my phone or the computer",
    /* Five, not seven. A screen habit kept every single day is the
       one people quit first, and a standard nobody meets teaches
       them the tracker is noise. */
    habit: { name: "Screen off an hour before bed", icon: "computer", timesPerWeek: 5 },
  },
  {
    id: "gaming",
    prompt: "I game when I should be doing something else",
    habit: { name: "Work first, then play", icon: "gaming", timesPerWeek: 5 },
  },
  {
    id: "family",
    prompt: "I'm around my family but not really there",
    habit: { name: "Phone down, time with the kids", icon: "family", timesPerWeek: 7 },
  },
  {
    id: "partner",
    prompt: "My partner gets whatever is left of me",
    habit: { name: "Real time with my partner", icon: "wife", timesPerWeek: 3 },
  },
  {
    id: "outside",
    prompt: "I barely get outside",
    habit: { name: "Get outside", icon: "sun", timesPerWeek: 5 },
  },
  {
    id: "food",
    prompt: "I eat whatever is quickest",
    habit: { name: "One meal I actually made", icon: "leaf", timesPerWeek: 5 },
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
