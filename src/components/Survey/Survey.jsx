import { useState } from "react";
import HabitIcon from "../HabitIcon/HabitIcon.jsx";
import {
  STRUGGLES,
  STRUGGLE_GROUPS,
  MAX_PICKS,
  habitsFor,
} from "../../utils/habitTemplates.js";
import "./Survey.css";

/* Two screens. Pick what is hard, then see exactly what will be
   created before anything is.

   The confirm step is the point. Generating habits straight from the
   answers would be the app deciding what someone's non-negotiables
   are, and a standard you did not set is one you resent rather than
   keep. Here the survey proposes and the person edits or drops any
   of it before a single habit exists. */
function Survey({ existingNames = [], onFinish, onSkip }) {
  const [picked, setPicked] = useState([]);
  const [proposed, setProposed] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const atLimit = picked.length >= MAX_PICKS;

  const toggle = (id) =>
    setPicked((current) =>
      current.includes(id)
        ? current.filter((x) => x !== id)
        : current.length >= MAX_PICKS
          ? current
          : [...current, id],
    );

  /* Anything already on their list is shown but not created again.
     Run from Profile this is the common case: somebody retaking the
     survey a month in has most of these already, and quietly adding a
     second "Drink water" beside the first would be a bug they have to
     clean up by hand. */
  const review = () =>
    setProposed(
      habitsFor(picked).map((habit) => ({
        ...habit,
        exists: existingNames.includes(habit.name),
      })),
    );

  const setRequired = (name, required) =>
    setProposed((current) =>
      current.map((h) => (h.name === name ? { ...h, required } : h)),
    );

  const drop = (name) =>
    setProposed((current) => current.filter((h) => h.name !== name));

  const create = () => {
    if (isSaving) return;
    setIsSaving(true);
    setError("");
    onFinish(proposed.filter((h) => !h.exists)).catch(() => {
      setIsSaving(false);
      setError("Couldn't set those up. You can add them from the Habits tab.");
    });
  };

  /* ---------- step two: confirm ---------- */

  if (proposed) {
    return (
      <div className="survey">
        <div className="survey__card">
          <h1 className="survey__title">Here's what I'd set up</h1>
          <p className="survey__lede">
            Change anything, drop anything. You can edit all of it later from
            the Habits tab.
          </p>

          {proposed.length === 0 ? (
            <p className="survey__empty">
              Nothing selected. You can always add habits yourself.
            </p>
          ) : (
            <ul className="survey__proposed">
              {proposed.map((habit) => (
                <li key={habit.name} className="survey-habit">
                  <span className="survey-habit__icon">
                    <HabitIcon name={habit.icon} />
                  </span>

                  <span className="survey-habit__text">
                    <span className="survey-habit__name">{habit.name}</span>
                    <span className="survey-habit__cadence">
                      {habit.timesPerWeek === 7
                        ? "Every day"
                        : `${habit.timesPerWeek} days a week`}
                    </span>
                  </span>

                  {habit.exists ? (
                    <span className="survey-habit__exists">Already set up</span>
                  ) : (
                    <button
                      type="button"
                      className={`survey-habit__required ${
                        habit.required ? "survey-habit__required_on" : ""
                      }`}
                      aria-pressed={habit.required}
                      onClick={() => setRequired(habit.name, !habit.required)}
                    >
                      {habit.required ? "Required" : "Optional"}
                    </button>
                  )}

                  <button
                    type="button"
                    className="survey-habit__drop"
                    aria-label={`Remove ${habit.name}`}
                    onClick={() => drop(habit.name)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          {error && <p className="survey__error">{error}</p>}

          <div className="survey__actions">
            <button
              className="survey__btn"
              type="button"
              disabled={isSaving}
              onClick={() => setProposed(null)}
            >
              Back
            </button>
            <button
              className="survey__btn survey__btn_primary"
              type="button"
              disabled={isSaving}
              onClick={create}
            >
              {isSaving
                ? "Setting up…"
                : proposed.length === 0
                  ? "Continue"
                  : (() => {
                      const fresh = proposed.filter((h) => !h.exists).length;
                      return fresh === 0 ? "Done" : `Set up ${fresh}`;
                    })()}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- step one: pick ---------- */

  return (
    <div className="survey">
      <div className="survey__card">
        <h1 className="survey__title">What's hardest right now?</h1>
        <p className="survey__lede">
          Pick up to {MAX_PICKS}. I'll turn them into habits you can track.
          Skip this if you'd rather set your own.
        </p>

        {STRUGGLE_GROUPS.map((group) => (
          <div key={group.id} className="survey__group">
            <p className="survey__group-label">{group.label}</p>
            <ul className="survey__list">
              {STRUGGLES.filter((s) => s.group === group.id).map((s) => {
                const on = picked.includes(s.id);
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      className={`survey__option ${on ? "survey__option_on" : ""}`}
                      aria-pressed={on}
                      /* Disabled rather than silently ignored once
                         three are chosen, so the cap is visible
                         instead of feeling like a broken tap. */
                      disabled={!on && atLimit}
                      onClick={() => toggle(s.id)}
                    >
                      <span className="survey__option-icon">
                        <HabitIcon name={s.habit.icon} />
                      </span>
                      {s.prompt}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <p className="survey__count">
          {picked.length} of {MAX_PICKS} chosen
        </p>

        <div className="survey__actions">
          <button className="survey__btn" type="button" onClick={onSkip}>
            Skip
          </button>
          <button
            className="survey__btn survey__btn_primary"
            type="button"
            disabled={picked.length === 0}
            onClick={review}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Survey;
