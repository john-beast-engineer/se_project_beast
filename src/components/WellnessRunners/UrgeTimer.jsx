import { useElapsedTimer } from "./useElapsedTimer.js";
import "./runners.css";

/* A guided ride-it-out timer: a shrinking ring with prompts that
   arrive as the minutes pass.

   Two deliberate choices. There is no skip-to-end — the point of the
   exercise is staying put, and a button that ends it early is the
   thing the urge would press. And the copy never promises the craving
   will shrink: the trials behind this show people act on urges less
   while rating the urge itself no weaker, so claiming otherwise would
   set up the one disappointment most likely to make someone quit. */

function UrgeTimer({ config, onComplete }) {
  const { durationSeconds, checkpoints, closing } = config;

  const { elapsed, isRunning, isDone, hasStarted, toggle } =
    useElapsedTimer(durationSeconds);

  const remaining = Math.max(0, Math.ceil(durationSeconds - elapsed));
  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, "0");

  const current = [...checkpoints]
    .reverse()
    .find((c) => elapsed >= c.at);

  const percent = (elapsed / durationSeconds) * 100;

  return (
    <div className="runner">
      <div className="urge">
        <div className="urge__bar">
          <span className="urge__fill" style={{ width: `${percent}%` }} />
        </div>
        <span className="urge__clock">
          {mm}:{ss}
        </span>
      </div>

      <p className="urge__prompt">
        {isDone
          ? closing
          : isRunning && current
            ? current.text
            : "Five minutes. You don't have to do anything but stay here."}
      </p>

      <div className="runner__actions">
        {!isDone && (
          <button
            className="runner__btn runner__btn_primary"
            type="button"
            onClick={toggle}
          >
            {isRunning ? "Pause" : hasStarted ? "Resume" : "Start"}
          </button>
        )}
        {isDone && onComplete && (
          <button
            className="runner__btn runner__btn_primary"
            type="button"
            onClick={onComplete}
          >
            Finish
          </button>
        )}
      </div>
    </div>
  );
}

export default UrgeTimer;
