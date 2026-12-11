import { useState } from "react";
import "./RatioChart.css";

/* Donut showing how activity splits across the kinds passed in. Takes
   an arbitrary list of segments rather than fixed pillars, so adding a
   fourth kind later needs no change here.

   Hand-drawn in SVG rather than pulling in a chart library: a handful
   of arcs does not justify ~100kB on a phone.

   The hues come from --chart-* in variables.css and were validated as
   a set against the dark surface — lightness, chroma, contrast and
   colour-blind separation. Identity never rests on colour alone: every
   segment is named with its own count in the legend. */

const SIZE = 200;
const RADIUS = 70;
const STROKE = 24;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 4; // arc length of the breathing room between segments

function RatioChart({ segments, emptyText }) {
  const [hovered, setHovered] = useState(null);

  const total = segments.reduce((sum, s) => sum + s.value, 0);

  if (total === 0) {
    return (
      <div className="ratio-chart ratio-chart_empty">
        <p className="ratio-chart__empty-text">{emptyText}</p>
      </div>
    );
  }

  /* Each arc is shortened by one GAP so neighbouring fills never
     touch, then offset by everything drawn before it. A segment worth
     less than the gap would render backwards, so it is clamped at
     zero and simply isn't drawn. */
  const arcs = segments.map((segment, i) => {
    const fraction = segment.value / total;
    const precedingValue = segments
      .slice(0, i)
      .reduce((sum, s) => sum + s.value, 0);

    return {
      ...segment,
      drawn: Math.max(CIRCUMFERENCE * fraction - GAP, 0),
      offset: -CIRCUMFERENCE * (precedingValue / total),
      fraction,
    };
  });

  const active = hovered ? arcs.find((a) => a.id === hovered) : null;

  return (
    <div className="ratio-chart">
      <div className="ratio-chart__plot">
        <svg
          className="ratio-chart__svg"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Activity balance: ${segments
            .map((s) => `${s.value} ${s.label}`)
            .join(", ")}.`}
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
                  hovered && hovered !== arc.id ? "ratio-chart__arc_dimmed" : ""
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
          {active ? (
            <>
              <span className="ratio-chart__center-value">
                {Math.round(active.fraction * 100)}%
              </span>
              <span className="ratio-chart__center-label">{active.label}</span>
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
