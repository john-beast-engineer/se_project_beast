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
  leaf: (
    <>
      <path d="M20 4c0 9-5.5 13-10 13A5 5 0 0 1 5 12C5 7 10 4 20 4Z" />
      <path d="M14 9c-4 2-6 5-7 11" />
    </>
  ),
  star: (
    <path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9L12 3.6Z" />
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
