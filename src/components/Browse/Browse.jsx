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
  getSavedExercises,
  saveExercise,
  unsaveExercise,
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
  const [savedIds, setSavedIds] = useState(new Set());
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
    if (!isLoggedIn) return;
    getSavedExercises()
      .then((saved) => setSavedIds(new Set(saved.map((s) => s.exerciseId))))
      .catch(console.error);
  }, [isLoggedIn]);

  useEffect(() => {
    if (workoutBeingEdited) seedFromWorkout(workoutBeingEdited);
  }, [workoutBeingEdited, seedFromWorkout]);

  const handleCardClick = (exercise) => setSelectedExercise(exercise);
  const handleCloseModal = () => setSelectedExercise(null);

  /* Flips the star locally first — a star that waits on a cold server
     feels broken — and puts it back if the request fails. */
  const handleToggleSave = (exercise) => {
    const wasSaved = savedIds.has(exercise.id);

    setSavedIds((current) => {
      const next = new Set(current);
      if (wasSaved) next.delete(exercise.id);
      else next.add(exercise.id);
      return next;
    });

    const request = wasSaved
      ? unsaveExercise(exercise.id)
      : saveExercise(exercise);

    request.catch((err) => {
      console.error(err);
      setSavedIds((current) => {
        const next = new Set(current);
        if (wasSaved) next.add(exercise.id);
        else next.delete(exercise.id);
        return next;
      });
    });
  };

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
      <h2>Browse workouts</h2>

      {isLoggedIn && (
        <button
          className="browse__create-btn"
          type="button"
          onClick={() => setIsExerciseModalOpen(true)}
        >
          + Add Exercise
        </button>
      )}

      {isLoggedIn && !isBuildMode && (
        <button
          className="browse__create-btn"
          type="button"
          onClick={() => setIsNamingOpen(true)}
        >
          + Create Workout
        </button>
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
              onToggleSave={isLoggedIn ? handleToggleSave : undefined}
              isSaved={savedIds.has(exercise.id)}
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
