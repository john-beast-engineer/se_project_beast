/* Shared date formatting for completion history.
   Kept out of xp.js: that file is the scoring model, not presentation. */

const MS_PER_DAY = 86400000;

/** Whole days between a past date and now, floored. */
export function daysSince(dateish) {
  if (!dateish) return null;
  const then = new Date(dateish);
  if (Number.isNaN(then.getTime())) return null;
  return Math.floor((Date.now() - then.getTime()) / MS_PER_DAY);
}

/** "Today" / "Yesterday" / "4 days ago". Null when there's no date. */
export function formatRelativeDay(dateish) {
  const days = daysSince(dateish);
  if (days === null) return null;
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

/** Short absolute date, for history rows where the exact day matters. */
export function formatShortDate(dateish) {
  if (!dateish) return "";
  const d = new Date(dateish);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString();
}
