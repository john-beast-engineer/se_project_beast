import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ActivityCard from "../ActivityCard/ActivityCard";
import ExerciseModal from "../ExerciseModal/ExerciseModal.jsx";
import SetsRepsModal from "../SetsRepsModal/SetsRepsModal.jsx";
import WorkoutNameModal from "../WorkoutNameModal/WorkoutNameModal.jsx";
import DraftBar from "../DraftBar/DraftBar.jsx";
import {
  getCustomExercises,
  createCustomExercise,
  deleteCustomExercise,
} from "../../utils/storage.js";
import CustomExerciseModal from "../CustomExerciseModal/CustomExerciseModal.jsx";
import {
  getExercises,
  normalizeWgerExercise,
  normalizeCustomExercise,
} from "../../utils/wgerApi.js";
import { useDraftWorkout } from "../../contexts/DraftWorkoutContext.js";
import "./Browse.css";

function Browse({ isLoggedIn, workoutBeingEdited, setWorkoutBeingEdited }) {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [isNamingOpen, setIsNamingOpen] = useState(false);
  const [pendingExercise, setPendingExercise] = useState(null);
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [query, setQuery] = useState("");

  const { draft, isBuildMode, startDraft, seedFromWorkout, addExercise } =
    useDraftWorkout();

  const loadExercises = () => {
    Promise.allSettled([getExercises(), getCustomExercises()])
      .then(([wgerResult, customResult]) => {
        const wger =
          wgerResult.status === "fulfilled"
            ? wgerResult.value.results.map(normalizeWgerExercise)
            : [];
        const custom =
          customResult.status === "fulfilled"
            ? customResult.value.map(normalizeCustomExercise)
            : [];
        setExercises([...custom, ...wger]);
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadExercises();
  }, []);


  useEffect(() => {
    if (workoutBeingEdited) seedFromWorkout(workoutBeingEdited);
  }, [workoutBeingEdited, seedFromWorkout]);

  const handleCardClick = (exercise) => setSelectedExercise(exercise);
  const handleCloseModal = () => setSelectedExercise(null);


  const handleCreateExercise = (data) => {
    createCustomExercise(data)
      .then(() => {
        setIsExerciseModalOpen(false);
        loadExercises();
      })
      .catch(console.error);
  };

  const handleCreateWorkout = (name) => {
    startDraft(name);
    setIsNamingOpen(false);
  };

  const handleStartAdd = (exercise) => setPendingExercise(exercise);

  const handleConfirmAdd = (sets, reps) => {
    addExercise(pendingExercise, sets, reps);
    setPendingExercise(null);
  };

  const handleDeleteExercise = (exerciseId) => {
    if (!window.confirm("Delete this exercise? Existing workouts keep it."))
      return;

    deleteCustomExercise(exerciseId).then(loadExercises).catch(console.error);
  };

  const handleAddFromDetail = (exercise) => {
    setSelectedExercise(null);
    setPendingExercise(exercise);
  };

  const handleSaved = () => {
    setWorkoutBeingEdited(null);
    navigate("/workout/workouts");
  };

  const visibleExercises = exercises.filter((ex) =>
    ex.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <main className="browse">
      <h2>Exercises</h2>

      {isLoggedIn && (
        <div className="browse__actions">
          <button
            className="browse__create-btn"
            type="button"
            onClick={() => setIsExerciseModalOpen(true)}
          >
            + Add Exercise
          </button>
          {!isBuildMode && (
            <button
              className="browse__create-btn"
              type="button"
              onClick={() => setIsNamingOpen(true)}
            >
              + Create Workout
            </button>
          )}
        </div>
      )}

      {draft && <DraftBar onSaved={handleSaved} />}

      <input
        className="browse__search"
        type="search"
        placeholder="Search exercises"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {visibleExercises.length === 0 ? (
        <div className="browse__empty">
          <p>No exercises match &quot;{query}&quot;.</p>
          {isLoggedIn && (
            <button
              className="browse__create-btn"
              type="button"
              onClick={() => setIsExerciseModalOpen(true)}
            >
              + Create &quot;{query}&quot;
            </button>
          )}
        </div>
      ) : (
        <ul className="browse__list">
          {visibleExercises.map((exercise) => (
            <ActivityCard
              key={exercise.id}
              exercise={exercise}
              onCardClick={handleCardClick}
              onCardAdd={handleStartAdd}
              onCardDelete={handleDeleteExercise}
              isBuildMode={isBuildMode}
            />
          ))}
        </ul>
      )}

      {selectedExercise && (
        <ExerciseModal
          exercise={selectedExercise}
          onClose={handleCloseModal}
          onAddToWorkout={handleAddFromDetail}
          isBuildMode={isBuildMode}
        />
      )}

      {pendingExercise && (
        <SetsRepsModal
          exercise={pendingExercise}
          onConfirm={handleConfirmAdd}
          onClose={() => setPendingExercise(null)}
        />
      )}

      {isNamingOpen && (
        <WorkoutNameModal
          onCreate={handleCreateWorkout}
          onClose={() => setIsNamingOpen(false)}
        />
      )}

      {isExerciseModalOpen && (
        <CustomExerciseModal
          isOpen={isExerciseModalOpen}
          onClose={() => setIsExerciseModalOpen(false)}
          onCreate={handleCreateExercise}
        />
      )}
    </main>
  );
}

export default Browse;
