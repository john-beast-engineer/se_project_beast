/* Wellness activities.
   ============================================================

   Each activity carries a `kind` that decides how it runs. The old
   version was a list of steps to read with a timer beside it, which
   meant none of these could actually be *done* in the app — you read
   the instructions and marked it complete.

   `evidence` is recorded honestly per activity, because it should
   drive how confidently the copy speaks. Where support is thin the
   activity says so rather than overselling.

   `needsSupport: true` marks the tools that touch addiction and acute
   distress. Those surface a route to real help — which, per the men's
   help-seeking literature, is itself one of the behaviour-change
   techniques that works rather than only a liability notice. */

export const wellnessActivities = [
  /* ---------------- CALM ---------------- */
  {
    id: "breathing-timer",
    name: "Breathing Timer",
    category: "CALM",
    kind: "paced-breathing",
    useWhen: "you're wound up and need to come down fast",
    description:
      "Paced breathing with a long exhale. Slowing to around six breaths a minute is the part that does the work — the longer out-breath is what signals your body to stand down.",
    evidence: "strong",
    config: {
      inhale: 4,
      holdIn: 4,
      exhale: 6,
      holdOut: 0,
      cycles: 10,
    },
  },
  {
    id: "grounding-54321",
    name: "5-4-3-2-1 Grounding",
    category: "CALM",
    kind: "checklist",
    useWhen: "your head is racing and you need to get back in the room",
    description:
      "Walk your attention down through five senses. It doesn't fix anything — it parks you in the present long enough to think straight.",
    evidence: "promising",
    config: {
      groups: [
        { label: "5 things you can see", count: 5 },
        { label: "4 things you can feel", count: 4 },
        { label: "3 things you can hear", count: 3 },
        { label: "2 things you can smell", count: 2 },
        { label: "1 thing you can taste", count: 1 },
      ],
    },
  },
  {
    id: "halt-check",
    name: "HALT Check",
    category: "CALM",
    kind: "checklist",
    useWhen: "you're about to do something you'll regret",
    description:
      "Hungry, Angry, Lonely, Tired. Most bad decisions are made standing in one of those four. Check which one you're in before you decide anything.",
    evidence: "practice-based",
    needsSupport: true,
    config: {
      groups: [
        { label: "Hungry — when did you last eat?", count: 1 },
        { label: "Angry — what's actually making you angry?", count: 1 },
        { label: "Lonely — who haven't you spoken to?", count: 1 },
        { label: "Tired — how did you sleep?", count: 1 },
      ],
      closing:
        "Whichever one you ticked, deal with that first. The decision can wait twenty minutes.",
    },
  },

  /* ---------------- MINDSET ---------------- */
  {
    id: "reframe-tool",
    name: "Reframe Tool",
    category: "MINDSET",
    kind: "written",
    useWhen: "one thought keeps running on a loop",
    description:
      "Catch the thought, test it, and write a version you'd actually believe. This is standard cognitive restructuring — one of the best-supported things in the whole field.",
    evidence: "strong",
    config: {
      prompts: [
        {
          id: "thought",
          label: "Write the thought exactly as it sounds in your head.",
          placeholder: "Not the polite version. The one you're actually hearing.",
        },
        {
          id: "cost",
          label: "What does believing it cost you?",
          placeholder: "What do you do, or not do, because of it?",
        },
        {
          id: "balanced",
          label: "Write a version that's true but survivable.",
          placeholder:
            "Not a pep talk. Something you'd still agree with tomorrow.",
        },
      ],
    },
  },
  {
    id: "thought-trial",
    name: "Thought Trial",
    category: "MINDSET",
    kind: "written",
    useWhen: "a thought feels like plain fact",
    description:
      "Put the thought in the dock and make it prove itself. Same machinery as the Reframe Tool, but slower and better for the ones that feel unarguable.",
    evidence: "strong",
    config: {
      prompts: [
        {
          id: "charge",
          label: "The charge — state the thought as an accusation.",
          placeholder: "\"I'm going to lose this.\"",
        },
        {
          id: "for",
          label: "Evidence for. Facts only.",
          placeholder: "Things another person would agree happened.",
        },
        {
          id: "against",
          label: "Evidence against. Facts only.",
          placeholder: "Times it didn't go that way. Be as fair here as above.",
        },
        {
          id: "verdict",
          label: "The verdict.",
          placeholder: "What would a fair judge say on this evidence?",
        },
      ],
    },
  },
  {
    id: "worry-window",
    name: "Worry Window",
    category: "MINDSET",
    kind: "written",
    useWhen: "worry is bleeding into everything",
    description:
      "Park the worry and give it an appointment. You're not refusing to think about it — you're deciding when. It stops the whole day being the meeting.",
    evidence: "good",
    config: {
      prompts: [
        {
          id: "worry",
          label: "What's circling?",
          placeholder: "Get it out of your head and onto the page.",
        },
        {
          id: "when",
          label: "When will you give it your full attention?",
          placeholder: "A real time today. 15 minutes is plenty.",
        },
        {
          id: "until",
          label: "What are you doing until then?",
          placeholder: "The next concrete thing.",
        },
      ],
      closing:
        "It's booked. If it comes back before then, you're allowed to tell it you already have a time set.",
    },
  },

  /* ---------------- FOCUS ---------------- */
  {
    id: "circle-of-control",
    name: "Circle of Control",
    category: "FOCUS",
    kind: "sorter",
    useWhen: "everything feels like it's on you at once",
    description:
      "Empty your head onto the page, then sort each item into what you can actually move and what you can't. Then pick one.",
    evidence: "good",
    config: {
      capturePrompt: "What's on you right now? One per line.",
      buckets: [
        { id: "mine", label: "I can move this" },
        { id: "not-mine", label: "Not mine to move" },
      ],
      closing: "Pick one from the left column. That's today's job.",
    },
  },
  {
    id: "ten-minute-start",
    name: "Ten-Minute Start",
    category: "FOCUS",
    kind: "countdown",
    useWhen: "you've been avoiding something for days",
    description:
      "Ten minutes on the thing you've been dodging. You can stop when it ends. Starting is the hard part — once you're moving, finishing usually takes care of itself.",
    evidence: "good",
    config: {
      minutes: 10,
      setupPrompt: "What are you starting?",
      runningText: "Ten minutes. That's the whole deal.",
      closing: "That's the hard part done. Keep going or stop — either counts.",
    },
  },
  {
    id: "if-then-plan",
    name: "If–Then Plan",
    category: "FOCUS",
    kind: "written",
    useWhen: "you know what to do and keep not doing it",
    description:
      "Decide in advance exactly when and where, so the choice is already made when the moment comes. Works best when you already want the thing — it's a bridge from intention to action, not a substitute for wanting it.",
    evidence: "good-but-oversold",
    config: {
      prompts: [
        {
          id: "goal",
          label: "What are you trying to do?",
          placeholder: "Be specific. \"Train\" is not specific.",
        },
        {
          id: "if",
          label: "IF — the exact moment. Time and place.",
          placeholder: "\"If it's 6am and I'm in the kitchen...\"",
        },
        {
          id: "then",
          label: "THEN — the exact action.",
          placeholder: "\"...then I put my shoes on and walk out the door.\"",
        },
        {
          id: "obstacle",
          label: "What usually stops you, and what do you do instead?",
          placeholder: "The second if–then. This is the one most people skip.",
        },
      ],
    },
  },
  {
    id: "values-compass",
    name: "Values Compass",
    category: "FOCUS",
    kind: "picker",
    useWhen: "you're busy but it all feels pointless",
    description:
      "Pick what you're actually in this for, then name one thing today that moves toward it. Motivation follows direction more reliably than it leads.",
    evidence: "good",
    config: {
      prompt: "Which one matters most right now?",
      options: [
        { id: "family", label: "Being someone my family can count on" },
        { id: "health", label: "Being strong and still here at 70" },
        { id: "work", label: "Doing work I'd put my name on" },
        { id: "character", label: "Keeping my word, especially to myself" },
        { id: "growth", label: "Being better at something than I was" },
        { id: "service", label: "Being useful to people around me" },
      ],
      followUp: {
        id: "action",
        label: "One thing today that moves toward it.",
        placeholder: "Small and specific beats big and vague.",
      },
    },
  },
  {
    id: "do-one-thing",
    name: "Do One Thing",
    category: "FOCUS",
    kind: "picker",
    useWhen: "you're flat and nothing seems worth starting",
    description:
      "When you're low, waiting to feel like it is a losing bet — action comes first and the mood follows. Pick one and go do it now.",
    evidence: "strong",
    config: {
      prompt: "Pick one. Doesn't matter which.",
      options: [
        { id: "outside", label: "Get outside for ten minutes" },
        { id: "move", label: "Move hard for five minutes" },
        { id: "text", label: "Message one person you've gone quiet on" },
        { id: "fix", label: "Fix one small thing that's been bugging you" },
        { id: "clean", label: "Clear one surface" },
        { id: "shower", label: "Shower and change clothes" },
        { id: "food", label: "Eat an actual meal" },
      ],
      followUp: {
        id: "when",
        label: "When are you doing it?",
        placeholder: "\"Now\" is a valid answer.",
      },
    },
  },
  {
    id: "coping-statements",
    name: "Coping Statements",
    category: "MINDSET",
    kind: "picker",
    useWhen: "you're spiralling and need something to hold",
    description:
      "Pick the line that lands and stay with it. Not a slogan — something true enough to stand on until the wave passes.",
    evidence: "promising",
    config: {
      prompt: "Which one do you need today?",
      options: [
        { id: "felt", label: "I've felt this before and it passed." },
        { id: "fact", label: "This is a feeling, not a forecast." },
        { id: "next", label: "I only have to handle the next hour." },
        { id: "hard", label: "I've done harder than this." },
        { id: "done", label: "Doing it scared still counts as doing it." },
        { id: "alone", label: "I don't have to carry this on my own." },
      ],
      followUp: {
        id: "why",
        label: "Why that one?",
        placeholder: "Optional. Sometimes writing it makes it stick.",
      },
    },
  },

  /* ---------------- CONTROL ---------------- */
  {
    id: "urge-surf",
    name: "Urge Surf",
    category: "CONTROL",
    kind: "urge-timer",
    useWhen: "a craving has hold of you right now",
    description:
      "Urges rise, peak and fall whether or not you feed them. The job isn't to make it stop — it's to still be here when it does. Trials show people act on cravings less with this, even when the craving itself feels no weaker.",
    evidence: "promising",
    needsSupport: true,
    config: {
      durationSeconds: 300,
      checkpoints: [
        { at: 0, text: "Name it. \"I'm having an urge.\" That's all." },
        { at: 45, text: "Where is it in your body? Chest, jaw, hands, gut?" },
        { at: 105, text: "Describe the sensation. Tight? Hot? Restless? Don't fight it — just watch it." },
        { at: 165, text: "Is it rising or easing? Either is fine. You're just reporting." },
        { at: 225, text: "Still here. Still haven't acted. That's the whole skill." },
        { at: 285, text: "Notice what it's doing now compared to when you started." },
      ],
      closing:
        "You rode it out. The urge didn't have to disappear for that to count.",
    },
  },
  {
    id: "chain-analysis",
    name: "Chain Analysis",
    category: "CONTROL",
    kind: "written",
    useWhen: "after a slip, once you're steady again",
    description:
      "Walk back through what led to it, link by link. The point isn't guilt — it's finding the one link you could realistically break next time.",
    evidence: "good",
    needsSupport: true,
    config: {
      prompts: [
        {
          id: "what",
          label: "What happened? Just the facts.",
          placeholder: "No commentary yet.",
        },
        {
          id: "before",
          label: "What was going on in the hours before?",
          placeholder: "Sleep, food, people, stress, where you were.",
        },
        {
          id: "trigger",
          label: "What was the first moment you felt it coming?",
          placeholder: "Earlier than you think.",
        },
        {
          id: "link",
          label: "Which link could you realistically break next time?",
          placeholder: "One. The easiest one, not the most important one.",
        },
        {
          id: "plan",
          label: "What do you do instead at that link?",
          placeholder: "Concrete. Something you could do tired and annoyed.",
        },
      ],
      closing:
        "One slip is data, not a verdict. You've got the link — that's more than you had an hour ago.",
    },
  },
];

/* Grouping for the browse screen. Order matters: CALM first because
   that's what someone in trouble reaches for. */
export const WELLNESS_CATEGORIES = [
  { id: "CALM", label: "Settle down", blurb: "For when you're activated" },
  { id: "MINDSET", label: "Think straight", blurb: "For when a thought has you" },
  { id: "FOCUS", label: "Get moving", blurb: "For when you're stuck or flat" },
  { id: "CONTROL", label: "Hold the line", blurb: "For urges and after slips" },
];

/* Activity ids that existed before this set was rewritten. Completion
   records store the id, so without this a run logged in November
   would show as "Unknown activity" forever. Maps to whichever current
   activity replaced it, or to null where nothing did. */
const LEGACY_IDS = {
  "coping-statements-loop": "coping-statements",
  "happy-chemical-menu": "do-one-thing",
};

/* Resolves a stored completion id to an activity, following the
   legacy map when the id predates the rewrite. */
export function findActivityById(id) {
  const direct = wellnessActivities.find((a) => a.id === id);
  if (direct) return direct;

  const mapped = LEGACY_IDS[id];
  return mapped ? wellnessActivities.find((a) => a.id === mapped) : undefined;
}
