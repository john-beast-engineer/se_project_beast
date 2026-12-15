import { useState } from "react";
import { useDraftWorkout } from "../../contexts/DraftWorkoutContext.js";
import "./DraftBar.css";

/* The in-progress workout, shown on every page you can add from.
   Pulled out of Browse so the catalogue and the saved list get the
   same bar without either owning it. */
function DraftBar({ onSaved }) {
  const { draft, isBuildMode, clearDraft, removeExercise, saveDraft } =
    useDraftWorkout();
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [addToProgram, setAddToProgram] = useState(false);
  const isNew = !draft?._id;

  if (!isBuildMode) return null;

  const handleSave = () => {
    setIsSaving(true);
    saveDraft({ inProgram: isNew && addToProgram })
      .then((saved) => {
        setIsSaving(false);
        setIsOpen(false);
        onSaved?.(saved);
      })
      .catch((err) => {
        console.error(err);
        setIsSaving(false);
      });
  };

  const handleDiscard = () => {
    if (draft.exercises.length > 0 && !window.confirm("Discard this workout?"))
      return;
    clearDraft();
    setIsOpen(false);
  };

  return (
    <div className="draft-bar">
      <div className="draft-bar__summary">
        <button
          className="draft-bar__toggle"
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
        >
          <span className="draft-bar__label">
            {draft._id ? "Editing" : "Building"}
          </span>
          <span className="draft-bar__name">{draft.name}</span>
          <span className="draft-bar__count">
            {draft.exercises.length}
            {draft.exercises.length === 1 ? " exercise" : " exercises"}
          </span>
          <span className="draft-bar__chevron">{isOpen ? "▲" : "▼"}</span>
        </button>

        <button
          className="draft-bar__save"
          type="button"
          onClick={handleSave}
          disabled={isSaving || draft.exercises.length === 0}
        >
          {isSaving
            ? "Saving…"
            : draft._id
              ? "Save changes"
              : addToProgram
                ? "Save to program"
                : "Save workout"}
        </button>
      </div>

      {isOpen && (
        <div className="draft-bar__details">
          {/* Only on a new workout. The button label changes with it,
              so the choice is still visible once this panel is shut. */}
          {isNew && (
            <label className="draft-bar__program">
              <input
                type="checkbox"
                checked={addToProgram}
                onChange={(e) => setAddToProgram(e.target.checked)}
              />
              <span>Add to my program</span>
            </label>
          )}
          {draft.exercises.length === 0 ? (
            <p className="draft-bar__empty">
              Nothing added yet. Star or tap an exercise to add it.
            </p>
          ) : (
            <ul className="draft-bar__list">
              {draft.exercises.map((exercise) => (
                <li key={exercise.id} className="draft-bar__item">
                  <span className="draft-bar__item-name">{exercise.name}</span>
                  <span className="draft-bar__item-sets">
                    {exercise.sets} × {exercise.reps}
                  </span>
                  <button
                    className="draft-bar__remove"
                    type="button"
                    aria-label={`Remove ${exercise.name}`}
                    onClick={() => removeExercise(exercise.id)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            className="draft-bar__discard"
            type="button"
            onClick={handleDiscard}
          >
            Discard
          </button>
        </div>
      )}
    </div>
  );
}

export default DraftBar;
