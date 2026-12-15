import { useState, useEffect } from "react";
import WorkoutCard from "../WorkoutCard/WorkoutCard.jsx";
import WorkoutModal from "../WorkoutModal/WorkoutModal.jsx";
import SetsRepsModal from "../SetsRepsModal/SetsRepsModal.jsx";
import { Link, useNavigate } from "react-router-dom";
import {
  getWorkouts,
  updateWorkout,
  deleteWorkout,
  completeWorkout,
} from "../../utils/storage.js";
import "./Workouts.css";

function Workouts({ setWorkoutBeingEdited }) {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState([]);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [editingExercise, setEditingExercise] = useState(null);

  useEffect(() => {
    getWorkouts()
      .then((data) => setWorkouts(data))
      .catch(console.error);
  }, []);

  const handleCardClick = (workout) => {
    setSelectedWorkout(workout);
  };

  const handleCloseModal = () => setSelectedWorkout(null);

  /* Logs a run instead of marking the workout done for good, so the
     workout stays in Saved and can be repeated tomorrow. */
  const handleCompleteWorkout = (durationSeconds) => {
    completeWorkout(selectedWorkout._id, durationSeconds)
      .then(() => setSelectedWorkout(null))
      .catch(console.error);
  };

  const handleEditWorkout = () => {
    setWorkoutBeingEdited(selectedWorkout);
    setSelectedWorkout(null);
    navigate("/workout/browse");
  };

  const handleDeleteWorkout = (id) => {
    if (!window.confirm("Delete this workout? This can't be undone.")) return;

    deleteWorkout(id)
      .then(() => {
        setWorkouts((current) => current.filter((w) => w._id !== id));
      })
      .catch(console.error);
  };

  /* The program is a flag on a saved workout, not a separate list, so
     adding and removing is one field changing. A workout taken out of
     the program stays exactly where it was in Saved. */
  const handleToggleProgram = (workout) => {
    updateWorkout(workout._id, { inProgram: !workout.inProgram })
      .then((updated) => {
        setWorkouts((current) =>
          current.map((w) => (w._id === updated._id ? updated : w)),
        );
      })
      .catch(console.error);
  };

  const handleRemoveExercise = (exerciseId) => {
    const updateExercises = selectedWorkout.exercises.filter(
      (ex) => ex.id !== exerciseId,
    );

    updateWorkout(selectedWorkout._id, { exercises: updateExercises })
      .then((updatedWorkout) => {
        setWorkouts((current) =>
          current.map((w) =>
            w._id === updatedWorkout._id ? updatedWorkout : w,
          ),
        );
        setSelectedWorkout(updatedWorkout);
      })
      .catch(console.error);
  };

  const handleUpdateExercise = (sets, reps) => {
    const updatedExercises = selectedWorkout.exercises.map((ex) =>
      ex.id === editingExercise.id ? { ...ex, sets, reps } : ex,
    );

    updateWorkout(selectedWorkout._id, { exercises: updatedExercises })
      .then((updatedWorkout) => {
        setWorkouts((current) =>
          current.map((w) =>
            w._id === updatedWorkout._id ? updatedWorkout : w,
          ),
        );
        setSelectedWorkout(updatedWorkout);
        setEditingExercise(null);
      })
      .catch(console.error);
  };

  const programWorkouts = workouts.filter((w) => w.inProgram);

  return (
    <main className="workouts">
      <h2>Your Workouts</h2>

      {/* The program comes first because it answers "what am I doing
          this week", which is the question people open this tab with.
          Saved is the library underneath it. A workout in the program
          appears in both: the program is a selection over the library,
          not a move out of it. */}
      <section className="workouts__section">
        <div className="workouts__section-head">
          <h3 className="workouts__section-title">Workout program</h3>
          {programWorkouts.length > 0 && (
            <span className="workouts__section-count">
              {programWorkouts.length}
            </span>
          )}
        </div>

        {programWorkouts.length === 0 ? (
          <p className="workouts__hint">
            Nothing in your program yet. Add one from your saved workouts
            below, or build a new one straight into it.
          </p>
        ) : (
          <ul className="workouts__list">
            {programWorkouts.map((workout) => (
              <WorkoutCard
                key={workout._id}
                workout={workout}
                onCardClick={handleCardClick}
                onToggleProgram={handleToggleProgram}
              />
            ))}
          </ul>
        )}
      </section>

      <section className="workouts__section">
        <div className="workouts__section-head">
          <h3 className="workouts__section-title">Saved workouts</h3>
          <Link to="/workout/browse" className="workouts__build">
            Build one
          </Link>
        </div>

        {workouts.length === 0 ? (
          <div className="workouts__empty">
            <p>You have not selected any workouts yet.</p>
            <Link to="/workout/browse" className="workouts__empty-link">
              Build your first &rarr;
            </Link>
          </div>
        ) : (
          <ul className="workouts__list">
            {workouts.map((workout) => (
              <WorkoutCard
                key={workout._id}
                workout={workout}
                onCardClick={handleCardClick}
                onDelete={handleDeleteWorkout}
                onToggleProgram={handleToggleProgram}
              />
            ))}
          </ul>
        )}
      </section>

      {selectedWorkout && (
        <WorkoutModal
          workout={selectedWorkout}
          onClose={handleCloseModal}
          onComplete={handleCompleteWorkout}
          onRemoveExercise={handleRemoveExercise}
          onAddExercise={handleEditWorkout}
          onEditExercise={setEditingExercise}
        />
      )}

      {editingExercise && (
        <SetsRepsModal
          exercise={editingExercise}
          isEdit
          onConfirm={handleUpdateExercise}
          onClose={() => setEditingExercise(null)}
        />
      )}
    </main>
  );
}

export default Workouts;
