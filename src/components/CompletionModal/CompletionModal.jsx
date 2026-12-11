import { useEffect } from "react";
import { formatDuration } from "../../utils/xp.js";
import { formatShortDate, formatRelativeDay } from "../../utils/dates.js";
import "./CompletionModal.css";

/* Read-only view of one logged run. It reads the snapshot stored on the
   completion rather than the live workout, so it shows what was
   actually done even if the workout has been edited or deleted since. */
function CompletionModal({ completion, onClose }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const exercises = completion.exercises || [];

  return (
    <div className="completion-modal" onClick={handleOverlayClick}>
      <div className="completion-modal__container">
        <button
          className="completion-modal__close"
          type="button"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <h2 className="completion-modal__title">{completion.workoutName}</h2>

        <div className="completion-modal__meta">
          <span className="completion-modal__date">
            {formatRelativeDay(completion.completedAt)} ·{" "}
            {formatShortDate(completion.completedAt)}
          </span>
          {completion.durationSeconds != null && (
            <span className="completion-modal__duration">
              {formatDuration(completion.durationSeconds)}
            </span>
          )}
        </div>

        {exercises.length === 0 ? (
          <p className="completion-modal__empty">
            This run was logged before exercises were recorded with each
            completion.
          </p>
        ) : (
          <ul className="completion-modal__list">
            {exercises.map((exercise, index) => (
              <li key={exercise.id ?? index} className="completion-modal__item">
                <span className="completion-modal__exercise">
                  {exercise.name}
                </span>
                {exercise.sets != null && (
                  <span className="completion-modal__sets">
                    {exercise.sets} × {exercise.reps}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default CompletionModal;
