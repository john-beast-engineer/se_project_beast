import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import ActivityCard from "../ActivityCard/ActivityCard";
import ExerciseModal from "../ExerciseModal/ExerciseModal.jsx";
import SetsRepsModal from "../SetsRepsModal/SetsRepsModal.jsx";
import WorkoutNameModal from "../WorkoutNameModal/WorkoutNameModal.jsx";
import DraftBar from "../DraftBar/DraftBar.jsx";
import { getSavedExercises, unsaveExercise } from "../../utils/storage.js";
import { useDraftWorkout } from "../../contexts/DraftWorkoutContext.js";
import "./SavedExercises.css";

/* The shortlist: exercises starred from the catalogue, so building a
   familiar workout is picking from a handful rather than searching the
   whole library again. */
function SavedExercises() {
  const navigate = useNavigate();
  const [saved, setSaved] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [pendingExercise, setPendingExercise] = useState(null);
  const [isNamingOpen, setIsNamingOpen] = useState(false);

  const { draft, isBuildMode, startDraft, addExercise } = useDraftWorkout();

  useEffect(() => {
    getSavedExercises()
      .then(setSaved)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  /* The stored record carries the normalized shape under exerciseId;
     the cards and the draft both expect it as `id`. */
  const exercises = saved.map((s) => ({
    id: s.exerciseId,
    name: s.name,
    category: s.category,
    imageUrl: s.imageUrl,
    videoUrl: s.videoUrl,
    description: s.description,
    source: s.source,
  }));

  const handleUnsave = (exercise) => {
    setSaved((current) =>
      current.filter((s) => s.exerciseId !== exercise.id),
    );
    unsaveExercise(exercise.id).catch((err) => {
      console.error(err);
      getSavedExercises().then(setSaved).catch(console.error);
    });
  };

  const handleConfirmAdd = (sets, reps) => {
    addExercise(pendingExercise, sets, reps);
    setPendingExercise(null);
  };

  const handleSaved = () => navigate("/workout/workouts");

  return (
    <main className="saved-exercises">
      <h2>Saved exercises</h2>

      {!isBuildMode && exercises.length > 0 && (
        <button
          className="saved-exercises__build"
          type="button"
          onClick={() => setIsNamingOpen(true)}
        >
          + Build a workout from these
        </button>
      )}

      {draft && <DraftBar onSaved={handleSaved} />}

      {isLoading ? null : exercises.length === 0 ? (
        <div className="saved-exercises__empty">
          <p>Nothing saved yet.</p>
          <p className="saved-exercises__hint">
            Tap the star on any exercise and it lands here, so you don&apos;t
            have to go hunting for it next time.
          </p>
          <Link to="/workout/browse" className="saved-exercises__link">
            Browse exercises →
          </Link>
        </div>
      ) : (
        <ul className="saved-exercises__list">
          {exercises.map((exercise) => (
            <ActivityCard
              key={exercise.id}
              exercise={exercise}
              onCardClick={setSelectedExercise}
              onCardAdd={setPendingExercise}
              onToggleSave={handleUnsave}
              isSaved
              isBuildMode={isBuildMode}
            />
          ))}
        </ul>
      )}

      {selectedExercise && (
        <ExerciseModal
          exercise={selectedExercise}
          onClose={() => setSelectedExercise(null)}
          onAddToWorkout={(exercise) => {
            setSelectedExercise(null);
            setPendingExercise(exercise);
          }}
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
          onCreate={(name) => {
            startDraft(name);
            setIsNamingOpen(false);
          }}
          onClose={() => setIsNamingOpen(false)}
        />
      )}
    </main>
  );
}

export default SavedExercises;
