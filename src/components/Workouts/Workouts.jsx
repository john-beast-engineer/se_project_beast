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
  getWorkoutCompletions,
} from "../../utils/storage.js";
import "./Workouts.css";

function Workouts({ setWorkoutBeingEdited }) {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [editingExercise, setEditingExercise] = useState(null);

  useEffect(() => {
    getWorkouts()
      .then((data) => setWorkouts(data))
      .catch(console.error);

    getWorkoutCompletions().then(setCompletions).catch(console.error);
  }, []);

  /* Completions arrive newest-first from the server, so the first match
     for a workout is its most recent run. */
  const lastCompletionFor = (workoutId) =>
    completions.find((c) => c.workoutId === workoutId) || null;

  const handleCardClick = (workout) => {
    setSelectedWorkout(workout);
  };

  const handleCloseModal = () => setSelectedWorkout(null);

  /* Logs a run instead of marking the workout done for good, so the
     workout stays in Saved and can be repeated tomorrow. */
  const handleCompleteWorkout = (durationSeconds) => {
    completeWorkout(selectedWorkout._id, durationSeconds)
      .then((completion) => {
        setCompletions((current) => [completion, ...current]);
        setSelectedWorkout(null);
      })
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

  return (
    <main className="workouts">
      <h2>Your Workouts</h2>

      {workouts.length === 0 ? (
        <div className="workouts__empty">
          <p>You have not selected any workouts yet.</p>
          <Link to="/workout/browse" className="workouts__empty-link">
            Build your first →
          </Link>
        </div>
      ) : (
        <ul className="workouts__list">
          {workouts.map((workout) => (
            <WorkoutCard
              key={workout._id}
              workout={workout}
              lastCompletion={lastCompletionFor(workout._id)}
              onCardClick={handleCardClick}
              onDelete={handleDeleteWorkout}
            />
          ))}
        </ul>
      )}

      {selectedWorkout && (
        <WorkoutModal
          workout={selectedWorkout}
          lastCompletion={lastCompletionFor(selectedWorkout._id)}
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
