import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import XpBar from "../XpBar/XpBar.jsx";
import {
  getWorkoutCompletions,
  deleteWorkoutCompletion,
  getWellnessCompletions,
} from "../../utils/storage.js";
import { wellnessActivities } from "../../utils/wellnessActivities.js";
import { calculateXp, getProgress, formatDuration } from "../../utils/xp.js";
import { formatShortDate } from "../../utils/dates.js";
import { BRAND } from "../../config/brand.js";
import "./Dashboard.css";

function Dashboard({ isLoggedIn }) {
  const [workoutCompletions, setWorkoutCompletions] = useState([]);
  const [wellnessCompletions, setWellnessCompletions] = useState([]);

  useEffect(() => {
    if (!isLoggedIn) return;

    getWorkoutCompletions().then(setWorkoutCompletions).catch(console.error);

    getWellnessCompletions().then(setWellnessCompletions).catch(console.error);
  }, [isLoggedIn]);

  /* XP is counted off completion records, so repeating a workout earns
     it again — the old boolean could only ever be worth 50 once. */
  const xp = calculateXp(
    workoutCompletions.length,
    wellnessCompletions.length,
  );
  const progress = getProgress(xp);

  /* Removes the record of a run, not the workout itself. The workout
     lives in Saved and is untouched. */
  const handleDeleteCompletion = (id) => {
    if (!window.confirm("Remove this from your history?")) return;
    deleteWorkoutCompletion(id)
      .then(() => {
        setWorkoutCompletions((current) => current.filter((c) => c._id !== id));
      })
      .catch(console.error);
  };

  return (
    <main className="dashboard">
      <section className="dashboard__beast">
        <img
          src={progress.level.image}
          alt={progress.level.name}
          className="dashboard__beast-art"
        />
        <h2 className="dashboard__beast-name">{progress.level.name}</h2>
        {progress.next && (
          <p className="dashboard__beast-next">
            {progress.max - progress.current} {BRAND.pointsLabel} to{" "}
            {progress.next.name}
          </p>
        )}
      </section>
      <XpBar current={progress.current} max={progress.max} />

      <nav className="dashboard__tiles">
        <NavLink
          to="/workout"
          className="dashboard__tile dashboard__tile_workout"
        >
          <span className="dashboard__tile-label">Workout</span>
        </NavLink>
        <NavLink
          to="/wellness"
          className="dashboard__tile dashboard__tile_wellness"
        >
          <span className="dashboard__tile-label">Wellness</span>
        </NavLink>
      </nav>

      <section className="dashboard__completed">
        <h2 className="dashboard__heading">
          {BRAND.copy.completedWorkoutsHeading}
        </h2>
        {!isLoggedIn ? (
          <p className="dashboard__prompt">
            {BRAND.copy.loginToTrackWorkouts}
          </p>
        ) : workoutCompletions.length === 0 ? (
          <p className="dashboard__prompt">{BRAND.copy.noWorkoutsYet}</p>
        ) : (
          <ul className="dashboard__list">
            {workoutCompletions.map((completion) => (
              <li key={completion._id} className="dashboard__history-item">
                <span className="dashboard__history-name">
                  {completion.workoutName}
                </span>
                <span className="dashboard__history-meta">
                  {formatShortDate(completion.completedAt)}
                  {completion.durationSeconds != null
                    ? ` · ${formatDuration(completion.durationSeconds)}`
                    : ""}
                </span>
                <button
                  className="dashboard__history-delete"
                  type="button"
                  aria-label={`Remove ${completion.workoutName} from history`}
                  onClick={() => handleDeleteCompletion(completion._id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="dashboard__completed">
        <h2 className="dashboard__heading">
          {BRAND.copy.completedWellnessHeading}
        </h2>
        {!isLoggedIn ? (
          <p className="dashboard__prompt">
            {BRAND.copy.loginToTrackWellness}
          </p>
        ) : wellnessCompletions.length === 0 ? (
          <p className="dashboard__prompt">{BRAND.copy.noWellnessYet}</p>
        ) : (
          <ul className="dashboard__list">
            {wellnessCompletions.map((completion) => {
              const activity = wellnessActivities.find(
                (a) => a.id === completion.activityId,
              );
              return (
                <li key={completion._id} className="dashboard__wellness-item">
                  <span className="dashboard__wellness-name">
                    {activity ? activity.name : "Unknown activity"}
                  </span>
                  <span className="dashboard__wellness-date">
                    {formatShortDate(completion.completedAt)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
