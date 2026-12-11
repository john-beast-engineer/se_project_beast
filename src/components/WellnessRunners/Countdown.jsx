import { useState } from "react";
import { useElapsedTimer } from "./useElapsedTimer.js";
import "./runners.css";

/* Name the thing, then run the clock. Naming it first is not padding:
   "ten minutes of something" is exactly the vagueness that makes the
   task avoidable, which is the problem this is for. */
function Countdown({ config, onComplete }) {
  const { minutes, setupPrompt, runningText, closing } = config;
  const total = minutes * 60;

  const [task, setTask] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const { elapsed, isRunning, isDone, toggle, start } = useElapsedTimer(total);

  if (!hasStarted) {
    return (
      <div className="runner">
        <label className="written__label" htmlFor="countdown-task">
          {setupPrompt}
        </label>
        <input
          id="countdown-task"
          className="written__input"
          type="text"
          value={task}
          placeholder="The thing you've been walking past."
          onChange={(e) => setTask(e.target.value)}
        />
        <div className="runner__actions">
          <button
            className="runner__btn runner__btn_primary"
            type="button"
            disabled={!task.trim()}
            onClick={() => {
              setHasStarted(true);
              start();
            }}
          >
            Start {minutes} minutes
          </button>
        </div>
      </div>
    );
  }

  const remaining = Math.max(0, Math.ceil(total - elapsed));
  const mm = Math.floor(remaining / 60);
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="runner">
      <p className="countdown__task">{task}</p>
      <span className="countdown__clock">
        {mm}:{ss}
      </span>
      <p className="runner__meta">{isDone ? closing : runningText}</p>

      <div className="runner__actions">
        {!isDone && (
          <button
            className="runner__btn"
            type="button"
            onClick={toggle}
          >
            {isRunning ? "Pause" : "Resume"}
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

export default Countdown;
