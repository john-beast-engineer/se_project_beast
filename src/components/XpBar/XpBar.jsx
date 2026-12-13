import "./XpBar.css";

/* showLabel is off wherever the caller already prints the numbers
   beside the bar. Two copies of "30 / 70" stacked on top of each
   other reads as a rendering fault rather than emphasis. */
function XpBar({ current, max, showLabel = true }) {
  const percent = max > 0 ? Math.min((current / max) * 100, 100) : 100;

  return (
    <div className="xp-bar">
      <div className="xp-bar__fill" style={{ width: `${percent}%` }} />
      {showLabel && (
        <span className="xp-bar__label">
          {current} / {max} XP
        </span>
      )}
    </div>
  );
}

export default XpBar;
