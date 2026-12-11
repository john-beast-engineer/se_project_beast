import { formatRelativeDay } from "../../utils/dates.js";
import { formatDuration } from "../../utils/xp.js";
import "./WorkoutCard.css";

function WorkoutCard({ workout, lastCompletion, onCardClick, onDelete }) {
  const name = workout.name;
  const count = workout.exercises.length;

  /* Workouts are reusable templates now, so "done" is no longer a state
     the card sits in — what's useful is when it was last run. */
  const lastRun = lastCompletion
    ? formatRelativeDay(lastCompletion.completedAt)
    : null;
  const lastTime =
    lastCompletion && lastCompletion.durationSeconds != null
      ? formatDuration(lastCompletion.durationSeconds)
      : null;

  const handleClick = () => {
    onCardClick?.(workout);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(workout._id);
  };

  return (
    <li className="workout-card" onClick={handleClick}>
      <div className="workout-card__header">
        <h2 className="workout-card__name">{name}</h2>
      </div>
      <p className="workout-card__count">{count} exercises</p>
      {lastRun && (
        <span className="workout-card__last">
          {lastRun}
          {lastTime ? ` · ${lastTime}` : ""}
        </span>
      )}
      <button
        className="workout-card__delete"
        type="button"
        aria-label={`Delete ${name}`}
        onClick={handleDelete}
      >
        ×
      </button>
    </li>
  );
}

export default WorkoutCard;
