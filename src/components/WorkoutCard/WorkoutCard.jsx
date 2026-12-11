import "./WorkoutCard.css";

function WorkoutCard({ workout, onCardClick, onDelete }) {
  const name = workout.name;
  const count = workout.exercises.length;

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
