import { useState, useCallback } from "react";
import { createWorkout, updateWorkout } from "../utils/storage.js";
import { DraftWorkoutContext } from "./DraftWorkoutContext.js";

/* The workout being built, held above the routes.

   It used to be local state in Browse, which meant leaving that page
   threw the draft away. Now that exercises can be added from more than
   one tab — the catalogue and your saved list — the draft has to
   outlive any single page, otherwise switching tabs mid-build loses
   the work. */

export function DraftWorkoutProvider({ children }) {
  const [draft, setDraft] = useState(null);

  const startDraft = useCallback((name) => {
    setDraft({ name, exercises: [] });
  }, []);

  /* Seeds the draft from an existing workout, which is how editing
     works: same builder, but carrying an _id so saving updates in
     place instead of creating a second copy. */
  const seedFromWorkout = useCallback((workout) => {
    setDraft({
      _id: workout._id,
      name: workout.name,
      exercises: workout.exercises,
    });
  }, []);

  const clearDraft = useCallback(() => setDraft(null), []);

  const addExercise = useCallback((exercise, sets, reps) => {
    setDraft((current) => {
      if (!current) return current;
      /* Same exercise twice in one workout is almost always a
         mis-tap rather than an intent. */
      if (current.exercises.some((ex) => ex.id === exercise.id)) return current;

      return {
        ...current,
        exercises: [...current.exercises, { ...exercise, sets, reps }],
      };
    });
  }, []);

  const removeExercise = useCallback((exerciseId) => {
    setDraft((current) =>
      current
        ? {
            ...current,
            exercises: current.exercises.filter((ex) => ex.id !== exerciseId),
          }
        : current,
    );
  }, []);

  /* Resolves once the server has it, so the caller can navigate only
     after the save actually landed. */
  const saveDraft = useCallback(
    ({ inProgram = false } = {}) => {
      if (!draft) return Promise.resolve(null);

      /* inProgram only applies to a new workout. An existing one
         already has its own flag, and the toggle on its card is where
         that gets changed — editing exercises should not quietly move
         it in or out of the program. */
      const request = draft._id
        ? updateWorkout(draft._id, { exercises: draft.exercises })
        : createWorkout({ ...draft, inProgram });

      return request.then((saved) => {
        setDraft(null);
        return saved;
      });
    },
    [draft],
  );

  return (
    <DraftWorkoutContext.Provider
      value={{
        draft,
        isBuildMode: draft !== null,
        startDraft,
        seedFromWorkout,
        clearDraft,
        addExercise,
        removeExercise,
        saveDraft,
      }}
    >
      {children}
    </DraftWorkoutContext.Provider>
  );
}
