import { useContext } from "react";
import { CurrentUserContext } from "../../contexts/CurrentUserContext.js";
import "./ActivityCard.css";
import logo from "../../assets/logo1.png";

function ActivityCard({
  exercise,
  onCardClick,
  onCardAdd,
  onCardDelete,
  onToggleSave,
  isSaved,
  isBuildMode,
}) {
  const currentUser = useContext(CurrentUserContext);

  const name = exercise.name;
  const category = exercise.category;
  const imageUrl = exercise.imageUrl;
  const isCustom =
    exercise.source === "custom" && exercise.owner === currentUser._id;

  const handleClick = () => onCardClick?.(exercise);
  const handleAdd = (e) => {
    e.stopPropagation();
    onCardAdd(exercise);
  };
  const handleDelete = (e) => {
    e.stopPropagation();
    onCardDelete(exercise._id);
  };
  const handleToggleSave = (e) => {
    e.stopPropagation();
    onToggleSave(exercise);
  };

  console.log(exercise.owner, currentUser._id);

  return (
    <li className="card" onClick={handleClick}>
      <img
        className={imageUrl ? "card__image" : "card__image card__image--logo"}
        src={imageUrl || logo}
        alt={name}
      />

      <div className="card__info">
        <h2 className="card__name">{name}</h2>
        <p className="card__category">{category}</p>
      </div>

      {onToggleSave && (
        <button
          className={`card__save-btn ${isSaved ? "card__save-btn_on" : ""}`}
          type="button"
          aria-pressed={!!isSaved}
          aria-label={
            isSaved ? `Unsave ${name}` : `Save ${name} for reuse`
          }
          onClick={handleToggleSave}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9L12 3.6Z" />
          </svg>
        </button>
      )}

      {isCustom && onCardDelete && (
        <button
          className="card__delete-btn"
          type="button"
          onClick={handleDelete}
        >
          ×
        </button>
      )}

      {isBuildMode && (
        <button className="card__add-btn" type="button" onClick={handleAdd}>
          + Add
        </button>
      )}
    </li>
  );
}

export default ActivityCard;
