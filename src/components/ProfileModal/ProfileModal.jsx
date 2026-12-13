import { useEffect, useState } from "react";
import "./ProfileModal.css";

/* Deleting an account cannot be undone and takes every workout,
   completion, habit and tick with it. A single tap on a red button is
   not enough friction for that, and a window.confirm is one reflexive
   Enter away from the same outcome, so the real delete is gated behind
   typing the word. The cost is three seconds for someone who means it;
   the thing it prevents is permanent. */
const CONFIRM_WORD = "DELETE";

function ProfileModal({ user, onClose, onDelete, onBuildHabits }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, isDeleting]);

  const confirmed = typed.trim().toUpperCase() === CONFIRM_WORD;

  const runDelete = () => {
    if (!confirmed || isDeleting) return;
    setIsDeleting(true);
    setError("");
    onDelete().catch(() => {
      /* Stay open and keep the typed confirmation. Closing the modal on
         failure would leave someone unsure whether it worked. */
      setIsDeleting(false);
      setError("Couldn't delete the account. Check your connection and try again.");
    });
  };

  return (
    <div className="profile" onClick={isDeleting ? undefined : onClose}>
      <div
        className="profile__container"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="profile__close"
          type="button"
          onClick={onClose}
          disabled={isDeleting}
          aria-label="Close"
        >
          ×
        </button>

        <h2 className="profile__title" id="profile-title">
          Profile
        </h2>

        <dl className="profile__fields">
          <dt className="profile__label">Name</dt>
          <dd className="profile__value">{user.name || "—"}</dd>
          <dt className="profile__label">Email</dt>
          <dd className="profile__value">{user.email || "—"}</dd>
        </dl>

        {onBuildHabits && (
          <div className="profile__section">
            <p className="profile__section-note">
              Answer a few questions about what you&apos;re finding hard and
              I&apos;ll turn them into habits you can track.
            </p>
            <button
              className="profile__action-btn"
              type="button"
              onClick={onBuildHabits}
            >
              Build habits from what I&apos;m struggling with
            </button>
          </div>
        )}

        <div className="profile__danger">
          {!isConfirming ? (
            <>
              <p className="profile__danger-note">
                Deleting your account removes your workouts, completions,
                habits and everything you have logged. It cannot be undone.
              </p>
              <button
                className="profile__danger-btn"
                type="button"
                onClick={() => setIsConfirming(true)}
              >
                Delete account
              </button>
            </>
          ) : (
            <>
              <p className="profile__danger-note">
                Type <strong>{CONFIRM_WORD}</strong> to confirm. This is
                permanent.
              </p>
              <input
                className="profile__confirm-input"
                type="text"
                value={typed}
                autoFocus
                disabled={isDeleting}
                placeholder={CONFIRM_WORD}
                aria-label={`Type ${CONFIRM_WORD} to confirm`}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runDelete();
                }}
              />

              {error && <p className="profile__error">{error}</p>}

              <div className="profile__danger-actions">
                <button
                  className="profile__cancel-btn"
                  type="button"
                  disabled={isDeleting}
                  onClick={() => {
                    setIsConfirming(false);
                    setTyped("");
                    setError("");
                  }}
                >
                  Cancel
                </button>
                <button
                  className="profile__danger-btn"
                  type="button"
                  disabled={!confirmed || isDeleting}
                  onClick={runDelete}
                >
                  {isDeleting ? "Deleting…" : "Delete forever"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfileModal;
