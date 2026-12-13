/* The icon keys a habit may carry. Kept out of the component file so
   that file exports a component and nothing else — mixing the two
   breaks Vite's fast refresh.

   This list must stay in step with the `icon` enum on the server's
   habit model; anything not in both is rejected on save.

   Order is the picker's order, and it is deliberate: the first
   PICKER_PREVIEW_COUNT are the ones most habits actually use, because
   those are the only ones on screen until someone opens the rest. */
export const HABIT_ICON_KEYS = [
  /* The everyday eight. */
  "water",
  "exercise",
  "bedtime",
  "journal",
  "leaf",
  "sun",
  "family",
  "star",
  /* Behind the expander. */
  "wife",
  "gaming",
  "computer",
  "car",
  "shirt",
  "money",
  "sofa",
  "mower",
  "groceries",
  "broom",
];

/* How many the picker shows before you ask for the rest. Eighteen
   tiles at once is a wall you have to read rather than a set you can
   scan, and the long tail here is chores — real, but not what most
   people reach for first. */
export const PICKER_PREVIEW_COUNT = 8;
