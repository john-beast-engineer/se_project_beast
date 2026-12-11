/* The icon keys a habit may carry. Kept out of the component file so
   that file exports a component and nothing else — mixing the two
   breaks Vite's fast refresh.

   This list must stay in step with the `icon` enum on the server's
   habit model; anything not in both is rejected on save. */
export const HABIT_ICON_KEYS = [
  "water",
  "bedtime",
  "journal",
  "exercise",
  "family",
  "wife",
  "gaming",
  "computer",
  "sun",
  "leaf",
  "star",
];
