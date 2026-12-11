import "./WellnessCard.css";

function WellnessCard({ activity, onCardClick }) {
  return (
    <li className="wellness-card" onClick={() => onCardClick?.(activity)}>
      <h4 className="wellness-card__name">{activity.name}</h4>
      {/* The when, not the what: in the moment you're scanning for your
          own situation, not for a technique name you half remember. */}
      <p className="wellness-card__when">For when {activity.useWhen}</p>
    </li>
  );
}

export default WellnessCard;
