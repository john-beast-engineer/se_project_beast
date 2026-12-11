import { useState } from "react";
import "./RatioChart.css";

/* Two-segment donut showing the split between the body and mind
   pillars. Hand-drawn in SVG rather than pulling in a chart library:
   two arcs do not justify ~100kB on a phone.

   The two hues were checked against the dark surface for lightness,
   chroma, contrast and colour-blind separation (deuteranopia ΔE 17.7,
   well clear of the 8 floor). Identity never rests on colour alone —
   every segment is named with its own count in the legend. */

const SIZE = 200;
const RADIUS = 70;
const STROKE = 24;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 4; // arc length of the breathing room between segments

function RatioChart({ workoutCount, wellnessCount }) {
  const [hovered, setHovered] = useState(null);

  const total = workoutCount + wellnessCount;

  const segments = [
    {
      id: "workout",
      label: "Workouts",
      value: workoutCount,
      color: "var(--chart-workout)",
    },
    {
      id: "wellness",
      label: "Wellness",
      value: wellnessCount,
      color: "var(--chart-wellness)",
    },
  ];

  if (total === 0) {
    return (
      <div className="ratio-chart ratio-chart_empty">
        <p className="ratio-chart__empty-text">
          Complete a workout or a wellness activity and your balance shows up
          here.
        </p>
      </div>
    );
  }

  /* Each arc is shortened by one GAP so the two fills never touch,
     then offset by everything drawn before it. */
  let consumed = 0;
  const arcs = segments.map((segment) => {
    const fraction = segment.value / total;
    const full = CIRCUMFERENCE * fraction;
    const drawn = Math.max(full - GAP, 0);
    const arc = { ...segment, drawn, offset: -consumed, fraction };
    consumed += full;
    return arc;
  });

  return (
    <div className="ratio-chart">
      <div className="ratio-chart__plot">
        <svg
          className="ratio-chart__svg"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Activity balance: ${workoutCount} workouts, ${wellnessCount} wellness activities.`}
        >
          <circle
            className="ratio-chart__track"
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE}
          />
          {arcs.map((arc) =>
            arc.value === 0 ? null : (
              <circle
                key={arc.id}
                className={`ratio-chart__arc ${
                  hovered && hovered !== arc.id
                    ? "ratio-chart__arc_dimmed"
                    : ""
                }`}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={arc.color}
                strokeWidth={STROKE}
                strokeLinecap="butt"
                strokeDasharray={`${arc.drawn} ${CIRCUMFERENCE - arc.drawn}`}
                strokeDashoffset={arc.offset}
                onMouseEnter={() => setHovered(arc.id)}
                onMouseLeave={() => setHovered(null)}
              />
            ),
          )}
        </svg>

        <div className="ratio-chart__center" aria-hidden="true">
          {hovered ? (
            <>
              <span className="ratio-chart__center-value">
                {Math.round(
                  arcs.find((a) => a.id === hovered).fraction * 100,
                )}
                %
              </span>
              <span className="ratio-chart__center-label">
                {arcs.find((a) => a.id === hovered).label}
              </span>
            </>
          ) : (
            <>
              <span className="ratio-chart__center-value">{total}</span>
              <span className="ratio-chart__center-label">
                {total === 1 ? "activity" : "activities"}
              </span>
            </>
          )}
        </div>
      </div>

      {/* The legend carries the name and the number, so the chart is
          still readable with colour stripped out entirely. */}
      <ul className="ratio-chart__legend">
        {segments.map((segment) => (
          <li
            key={segment.id}
            className="ratio-chart__legend-item"
            onMouseEnter={() => setHovered(segment.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <span
              className="ratio-chart__swatch"
              style={{ background: segment.color }}
            />
            <span className="ratio-chart__legend-label">{segment.label}</span>
            <span className="ratio-chart__legend-value">
              {segment.value}
              <span className="ratio-chart__legend-pct">
                {Math.round((segment.value / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RatioChart;
