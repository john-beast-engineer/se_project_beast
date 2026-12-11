import { createContext, useContext } from "react";

/* Context and hook live here, apart from the provider component: a
   file that exports both a component and a plain function breaks
   Vite's fast refresh. Same split as CurrentUserContext. */
export const DraftWorkoutContext = createContext(null);

export function useDraftWorkout() {
  const context = useContext(DraftWorkoutContext);
  if (!context) {
    throw new Error("useDraftWorkout must be used inside DraftWorkoutProvider");
  }
  return context;
}
