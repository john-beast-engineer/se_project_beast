/* Written wellness notes live on the device, never on the server.

   Two reasons, both load-bearing. The first is product: the
   recommended way to work through a written tool is a physical
   journal, and the typed path exists for the times you don't have one
   on you — that's a scratch pad, not a record to curate. The second is
   that a server-side collection of users' mental-health writing is a
   liability out of all proportion to its value here. It would need a
   privacy policy, a consent flow, a retention answer, and it would
   make me the custodian of the most sensitive thing in the app. On the
   device it is the user's, and nobody else can read it.

   The API is promise-based and mirrors what the fetch helpers looked
   like, so the modal doesn't care where notes live. */

const KEY_PREFIX = "beast.wellnessNotes.";
const MAX_PER_ACTIVITY = 20;

const keyFor = (activityId) => `${KEY_PREFIX}${activityId}`;

/* localStorage throws rather than returning null in Safari private
   browsing and when a device is out of quota. A note that can't be
   kept is not a reason to break the activity, so every path here
   fails soft and the caller carries on. */
function readAll(activityId) {
  try {
    const raw = window.localStorage.getItem(keyFor(activityId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(activityId, entries) {
  try {
    window.localStorage.setItem(keyFor(activityId), JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

function makeId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getWellnessNotes(activityId) {
  return Promise.resolve(readAll(activityId));
}

export function createWellnessNote({ activityId, activityName, answers }) {
  const entry = {
    _id: makeId(),
    activityId,
    activityName,
    answers,
    createdAt: new Date().toISOString(),
  };

  /* Newest first, and capped. An uncapped list would grow until
     localStorage rejected the write, which would surface as a note
     silently failing to save months from now. */
  const next = [entry, ...readAll(activityId)].slice(0, MAX_PER_ACTIVITY);

  if (!writeAll(activityId, next)) {
    return Promise.reject(new Error("This device wouldn't store the note."));
  }
  return Promise.resolve(entry);
}

export function deleteWellnessNote(activityId, id) {
  const next = readAll(activityId).filter((entry) => entry._id !== id);
  writeAll(activityId, next);
  return Promise.resolve();
}

export function clearWellnessNotes(activityId) {
  try {
    window.localStorage.removeItem(keyFor(activityId));
  } catch {
    /* nothing to do — the notes are already unreachable */
  }
  return Promise.resolve();
}
