import "./WorkoutCard.css";

function WorkoutCard({ workout, onCardClick, onDelete, onToggleProgram }) {
  const name = workout.name;
  const count = workout.exercises.length;
  const inProgram = Boolean(workout.inProgram);

  const handleClick = () => {
    onCardClick?.(workout);
  };

  const stop = (handler) => (e) => {
    e.stopPropagation();
    handler();
  };

  return (
    <li className="workout-card" onClick={handleClick}>
      <div className="workout-card__header">
        <h2 className="workout-card__name">{name}</h2>
      </div>
      <p className="workout-card__count">
        {count} {count === 1 ? "exercise" : "exercises"}
      </p>

      <div className="workout-card__actions">
        {onToggleProgram && (
          /* Says what it will do, not what the workout currently is.
             A control labelled "In program" reads as a status and
             leaves people unsure whether pressing it adds or removes. */
          <button
            className={`workout-card__program ${
              inProgram ? "workout-card__program_on" : ""
            }`}
            type="button"
            aria-pressed={inProgram}
            onClick={stop(() => onToggleProgram(workout))}
          >
            {inProgram ? "Remove from program" : "Add to program"}
          </button>
        )}
        {onDelete && (
          <button
            className="workout-card__delete"
            type="button"
            aria-label={`Delete ${name}`}
            onClick={stop(() => onDelete(workout._id))}
          >
            &times;
          </button>
        )}
      </div>
    </li>
  );
}

export default WorkoutCard;
