import { useState } from "react";
import "./runners.css";

/* Grouped tick-boxes with a slot to name each one. Typing "the lamp"
   is what makes 5-4-3-2-1 work — ticking a box without naming the
   thing is just counting, and counting is exactly the kind of
   half-attention the exercise exists to interrupt. The text is
   optional so it still works one-handed in a bad moment. */
function Checklist({ config, onComplete }) {
  const { groups, closing } = config;

  const slots = groups.flatMap((group, gi) =>
    Array.from({ length: group.count }, (_, i) => ({
      key: `${gi}-${i}`,
      group: gi,
    })),
  );

  const [filled, setFilled] = useState({});

  const toggle = (key) =>
    setFilled((current) => ({
      ...current,
      [key]: current[key] === undefined ? "" : undefined,
    }));

  const setText = (key, text) =>
    setFilled((current) => ({ ...current, [key]: text }));

  const done = slots.filter((s) => filled[s.key] !== undefined).length;
  const allDone = done === slots.length;

  return (
    <div className="runner">
      {groups.map((group, gi) => (
        <div key={group.label} className="checklist__group">
          <p className="checklist__group-label">{group.label}</p>
          <ul className="checklist__items">
            {slots
              .filter((s) => s.group === gi)
              .map((slot) => {
                const isOn = filled[slot.key] !== undefined;
                return (
                  <li key={slot.key} className="checklist__item">
                    <button
                      type="button"
                      className={`checklist__tick ${
                        isOn ? "checklist__tick_on" : ""
                      }`}
                      aria-pressed={isOn}
                      aria-label={`${group.label} — mark`}
                      onClick={() => toggle(slot.key)}
                    >
                      ✓
                    </button>
                    <input
                      className="checklist__input"
                      type="text"
                      value={filled[slot.key] ?? ""}
                      placeholder={isOn ? "name it (optional)" : ""}
                      disabled={!isOn}
                      onChange={(e) => setText(slot.key, e.target.value)}
                    />
                  </li>
                );
              })}
          </ul>
        </div>
      ))}

      <p className="runner__meta">
        {done} of {slots.length}
      </p>

      {allDone && closing && <p className="runner__closing">{closing}</p>}

      {allDone && onComplete && (
        <div className="runner__actions">
          <button
            className="runner__btn runner__btn_primary"
            type="button"
            onClick={onComplete}
          >
            Finish
          </button>
        </div>
      )}
    </div>
  );
}

export default Checklist;
