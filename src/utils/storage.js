import { getToken } from "./token.js";

const BASE_URL = import.meta.env.PROD
  ? "https://se-project-beast-express.onrender.com"
  : "http://localhost:3001";

function checkResponse(res) {
  return res.ok ? res.json() : Promise.reject(`Error: ${res.status}`);
}

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  };
}

export function getWorkouts() {
  return fetch(`${BASE_URL}/workouts`, {
    headers: authHeaders(),
  }).then(checkResponse);
}

export function createWorkout({ name, exercises }) {
  return fetch(`${BASE_URL}/workouts`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ name, exercises }),
  }).then(checkResponse);
}

export function updateWorkout(id, updates) {
  return fetch(`${BASE_URL}/workouts/${id}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(updates),
  }).then(checkResponse);
}

export function deleteWorkout(id) {
  return fetch(`${BASE_URL}/workouts/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then(checkResponse);
}

/* Completing a workout writes a history record rather than flipping a
   flag on the workout, so the same workout can be done again and each
   run keeps its own date and duration. */
export function completeWorkout(workoutId, durationSeconds) {
  return fetch(`${BASE_URL}/workout-completions`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ workoutId, durationSeconds }),
  }).then(checkResponse);
}

export function getWorkoutCompletions() {
  return fetch(`${BASE_URL}/workout-completions`, {
    headers: authHeaders(),
  }).then(checkResponse);
}

export function deleteWorkoutCompletion(id) {
  return fetch(`${BASE_URL}/workout-completions/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then(checkResponse);
}

export function completeWellnessActivity(activityId, durationSeconds) {
  return fetch(`${BASE_URL}/wellness-completions`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ activityId, durationSeconds }),
  }).then(checkResponse);
}

export function getWellnessCompletions() {
  return fetch(`${BASE_URL}/wellness-completions`, {
    headers: authHeaders(),
  }).then(checkResponse);
}

/* ---- Wellness entries ----
   What someone wrote during a written activity. Owner-scoped on the
   server; there is no route here that could fetch anyone else's. */

export function getWellnessEntries(activityId) {
  const query = activityId
    ? `?${new URLSearchParams({ activityId })}`
    : "";
  return fetch(`${BASE_URL}/wellness-entries${query}`, {
    headers: authHeaders(),
  }).then(checkResponse);
}

export function createWellnessEntry({ activityId, activityName, answers }) {
  return fetch(`${BASE_URL}/wellness-entries`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ activityId, activityName, answers }),
  }).then(checkResponse);
}

export function deleteWellnessEntry(id) {
  return fetch(`${BASE_URL}/wellness-entries/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then(checkResponse);
}

/* ---- Habits ---- */

export function getHabits() {
  return fetch(`${BASE_URL}/habits`, {
    headers: authHeaders(),
  }).then(checkResponse);
}

export function createHabit({ name, icon }) {
  return fetch(`${BASE_URL}/habits`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ name, icon }),
  }).then(checkResponse);
}

export function deleteHabit(id) {
  return fetch(`${BASE_URL}/habits/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then(checkResponse);
}

/* Both bounds are optional — called bare it returns every tick, which
   is what the dashboard needs to total XP. Undefined must not reach
   the query string: "from=undefined" would be compared as a literal
   string against the dates and quietly return nothing. */
export function getHabitCheckins(from, to) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const query = params.toString();

  return fetch(
    `${BASE_URL}/habits/checkins/all${query ? `?${query}` : ""}`,
    { headers: authHeaders() },
  ).then(checkResponse);
}

/* Toggles in both directions — the server decides which way based on
   whether the tick already exists. */
export function toggleHabitCheckin(habitId, date) {
  return fetch(`${BASE_URL}/habits/checkins/toggle`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ habitId, date }),
  }).then(checkResponse);
}

export function getCustomExercises() {
  return fetch(`${BASE_URL}/custom-exercises`, {
    headers: authHeaders(),
  }).then(checkResponse);
}

export function deleteCustomExercise(id) {
  return fetch(`${BASE_URL}/custom-exercises/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then(checkResponse);
}

export function createCustomExercise({
  name,
  category,
  description,
  imageUrl,
  videoUrl,
}) {
  return fetch(`${BASE_URL}/custom-exercises`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ name, category, description, imageUrl, videoUrl }),
  }).then(checkResponse);
}
