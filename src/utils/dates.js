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

  /* A bare "YYYY-MM-DD" is parsed as UTC midnight by the Date
     constructor and then rendered in local time, so west of
     Greenwich every day key displays as the day before. Day keys are
     already local calendar dates, so they are split by hand rather
     than parsed. Full timestamps still go through Date as normal. */
  if (typeof dateish === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateish)) {
    const [y, m, d] = dateish.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString();
  }

  const d = new Date(dateish);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString();
}

/* ---- Habit day keys ----
   Built from the local calendar fields, never toISOString(): that
   converts to UTC first, so anyone west of Greenwich would see their
   evening logged as tomorrow. A habit day ends at the user's
   midnight. */

/** "YYYY-MM-DD" for a date in the user's own timezone. */
export function toDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** The last n day keys, oldest first and ending today. */
export function lastNDayKeys(n) {
  const keys = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    keys.push(toDateKey(d));
  }
  return keys;
}

/** One-letter weekday for a day key, for the strip header. */
export function weekdayInitial(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d)
    .toLocaleDateString(undefined, { weekday: "narrow" })
    .charAt(0);
}

/* Every day key from the start of the period up to and including
   today. The denominator for a ratio is days *elapsed*, not days in
   the period — on a Monday "2 of 28" would read as failure when the
   week has barely started. */
export function periodDayKeys(period) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let start;
  if (period === "week") {
    start = new Date(today);
    start.setDate(start.getDate() - start.getDay()); // back to Sunday
  } else if (period === "month") {
    start = new Date(today.getFullYear(), today.getMonth(), 1);
  } else {
    start = today;
  }

  const keys = [];
  const cursor = new Date(start);
  while (cursor <= today) {
    keys.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

/* Counts back from today while each day is present. Today missing is
   not a broken streak — the day isn't over — so the count starts at
   yesterday in that case and today simply hasn't been added yet. */
export function streakFrom(checkedKeys) {
  const set = new Set(checkedKeys);
  const cursor = new Date();

  if (!set.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (set.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** The n day keys ending at (and including) `endKey`, oldest first. */
export function windowEndingAt(endKey, n) {
  const [y, m, d] = endKey.split("-").map(Number);
  const keys = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const cursor = new Date(y, m - 1, d);
    cursor.setDate(cursor.getDate() - i);
    keys.push(toDateKey(cursor));
  }
  return keys;
}

/** Every day key from `startKey` to `endKey` inclusive, oldest first. */
export function dayKeysBetween(startKey, endKey) {
  const [sy, sm, sd] = startKey.split("-").map(Number);
  const cursor = new Date(sy, sm - 1, sd);
  const keys = [];
  /* Bounded so a bad or ancient start date cannot spin here. Two years
     is far more history than any tier replay needs. */
  for (let i = 0; i < 730; i += 1) {
    const key = toDateKey(cursor);
    keys.push(key);
    if (key >= endKey) break;
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

/** The Monday of the week containing `key`, as a day key.

    Weeks start Monday because a check-in asks about the week just
    worked, and a Sunday-start week splits a weekend down the middle. */
export function weekStartKey(key = toDateKey()) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  /* getDay is 0 for Sunday, so Sunday counts back six days rather
     than forward one. */
  const back = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - back);
  return toDateKey(date);
}
