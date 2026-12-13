/* Habit glyphs as inline SVG. Stroke-only on currentColor so one icon
   works lit or dim without a second asset, and nothing extra loads. */

const PATHS = {
  water: <path d="M12 3.5c3.2 3.6 5.2 6.3 5.2 8.8a5.2 5.2 0 0 1-10.4 0c0-2.5 2-5.2 5.2-8.8Z" />,
  bedtime: (
    <path d="M19 14.8A7.6 7.6 0 0 1 9.2 5a7.6 7.6 0 1 0 9.8 9.8Z" />
  ),
  journal: (
    <>
      <path d="M5 4.5h11a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2v-13Z" />
      <path d="M18 19.5H7a2 2 0 0 0 0 4h11" />
      <path d="M9 9h6M9 12.5h4" />
    </>
  ),
  exercise: (
    <>
      <path d="M4 9v6M7 7.5v9M17 7.5v9M20 9v6" />
      <path d="M7 12h10" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
    </>
  ),
  /* Three figures, the middle one shorter and set lower. The bodies
     are kept to non-overlapping x ranges — at 21px any overlap turns
     the group into one blob. */
  family: (
    <>
      <circle cx="6.2" cy="7" r="2.1" />
      <path d="M3 17.5v-1.2a3.2 3.2 0 0 1 6.4 0v1.2" />
      <circle cx="17.8" cy="7" r="2.1" />
      <path d="M14.6 17.5v-1.2a3.2 3.2 0 0 1 6.4 0v1.2" />
      <circle cx="12" cy="11.5" r="1.7" />
      <path d="M9.6 17.5v-1a2.4 2.4 0 0 1 4.8 0v1" />
    </>
  ),
  /* A pair under a heart — two figures alone would read as "family"
     again, and one figure alone reads as "profile". */
  wife: (
    <>
      <path d="M12 8 9.5 5.6a1.65 1.65 0 1 1 2.5-2.1 1.65 1.65 0 1 1 2.5 2.1L12 8Z" />
      <circle cx="7.8" cy="12.2" r="2" />
      <path d="M4.6 19.4v-1.3a3.2 3.2 0 0 1 6.4 0v1.3" />
      <circle cx="16.2" cy="12.2" r="2" />
      <path d="M13 19.4v-1.3a3.2 3.2 0 0 1 6.4 0v1.3" />
    </>
  ),
  gaming: (
    <>
      <path d="M7.5 9h9a5 5 0 0 1 4.9 4.1l.4 2.4a2.4 2.4 0 0 1-4.4 1.7L16 15.5H8l-1.4 1.7a2.4 2.4 0 0 1-4.4-1.7l.4-2.4A5 5 0 0 1 7.5 9Z" />
      <path d="M6.7 11.9v2.2M5.6 13h2.2" />
      <circle cx="15.7" cy="12.3" r="0.85" />
      <circle cx="17.6" cy="14" r="0.85" />
    </>
  ),
  computer: (
    <>
      <rect x="3.5" y="3.5" width="17" height="10" rx="1.5" />
      <path d="M12 13.5v2.6" />
      <rect x="5" y="17.4" width="14" height="3.1" rx="1" />
      <path d="M8 19h8" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4c0 9-5.5 13-10 13A5 5 0 0 1 5 12C5 7 10 4 20 4Z" />
      <path d="M14 9c-4 2-6 5-7 11" />
    </>
  ),
  star: (
    <path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9L12 3.6Z" />
  ),
  /* An SUV rather than a sedan: the tall greenhouse and the short
     hood are what make it read as one at 21px. The belt line and the
     pillar do most of the work — without them it is a loaf. */
  car: (
    <>
      <path d="M3 16v-4l2.4-5a1.5 1.5 0 0 1 1.36-.86h10.48A1.5 1.5 0 0 1 18.6 7L21 12v4" />
      <path d="M3 12h18M12 7.14V12" />
      <circle cx="7.5" cy="16.6" r="1.9" />
      <circle cx="16.5" cy="16.6" r="1.9" />
      <path d="M3 16.6h1.6M9.4 16.6h5.2M18.4 16.6H21" />
    </>
  ),
  /* Laundry and dry cleaning. Collared rather than a plain tee, so
     it does not read as "clothes" in general. */
  shirt: (
    <>
      <path d="M9 3.5 4.8 5.6a1 1 0 0 0-.52 1.07l.62 3.1a1 1 0 0 0 1.18.78l1.42-.35V20a.8.8 0 0 0 .8.8h7.4a.8.8 0 0 0 .8-.8v-9.8l1.42.35a1 1 0 0 0 1.18-.78l.62-3.1a1 1 0 0 0-.52-1.07L15 3.5" />
      <path d="M9 3.5 12 7l3-3.5" />
    </>
  ),
  money: (
    <>
      <path d="M12 3.2v17.6" />
      <path d="M16.2 7.3c0-1.9-1.88-3.1-4.2-3.1s-4.2 1.2-4.2 3.1 1.88 2.9 4.2 3.5 4.2 1.6 4.2 3.5-1.88 3.1-4.2 3.1-4.2-1.2-4.2-3.1" />
    </>
  ),
  sofa: (
    <>
      <path d="M6.2 11.5V8.1a1.8 1.8 0 0 1 1.8-1.8h8a1.8 1.8 0 0 1 1.8 1.8v3.4" />
      <path d="M3.3 16.8v-3.4a1.95 1.95 0 1 1 3.9 0v1.3h9.6v-1.3a1.95 1.95 0 1 1 3.9 0v3.4Z" />
      <path d="M5 16.8v1.9M19 16.8v1.9" />
    </>
  ),
  /* A push mower is the hardest of these to read small. The signals
     that carry it are the long swept handle and the grass underneath
     — without the grass it is a hand cart, which is exactly what the
     first attempt looked like. */
  mower: (
    <>
      <path d="M21 4.2a1.8 1.8 0 0 0-2.6.25L15.3 8.3" />
      <path d="M3 15.1v-3.1a1 1 0 0 1 1-1h6.8V9.2a1 1 0 0 1 1-1h2.6a1 1 0 0 1 1 1v5.9" />
      <circle cx="5.7" cy="16.9" r="1.75" />
      <circle cx="13" cy="16.9" r="1.75" />
      <path d="M2.4 20.6h19.2" />
    </>
  ),
  groceries: (
    <>
      <path d="M5.5 8.5h13l-1.06 11.1a1.2 1.2 0 0 1-1.2 1.08H7.76a1.2 1.2 0 0 1-1.2-1.08L5.5 8.5Z" />
      <path d="M9 8.5V6.2a3 3 0 0 1 6 0v2.3" />
    </>
  ),
  /* Upright rather than angled. A diagonal broom and a diagonal mop
     are the same icon at this size; the flare and the bristle lines
     are what separate them. */
  broom: (
    <>
      <path d="M12 2.8v8.4" />
      <path d="M8.4 11.2h7.2l1.48 5.6a1 1 0 0 1-.97 1.25H7.89a1 1 0 0 1-.97-1.25l1.48-5.6Z" />
      <path d="M10.2 11.4 9.5 18.05M13.8 11.4l.7 6.65" />
    </>
  ),
};

function HabitIcon({ name, className = "" }) {
  return (
    <svg
      className={`habit-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name] || PATHS.star}
    </svg>
  );
}

export default HabitIcon;
