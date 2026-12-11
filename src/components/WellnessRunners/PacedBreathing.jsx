import { useElapsedTimer } from "./useElapsedTimer.js";
import "./runners.css";

/* A breath pacer you can actually follow: the ring expands on the way
   in, holds, and contracts on the way out.

   Phase is derived from elapsed time on one 100ms tick rather than
   chained setTimeouts per phase. Chained timeouts drift — each one
   fires a little late and the error compounds, so by cycle eight the
   pacer is visibly behind. Deriving from a single start timestamp
   can't drift, and it also survives the tab being backgrounded:
   coming back, it recalculates where it should be instead of
   resuming where it stopped. */

function PacedBreathing({ config, onComplete }) {
  const { inhale, holdIn, exhale, holdOut, cycles } = config;

  const phases = [
    { id: "inhale", label: "In", seconds: inhale },
    { id: "holdIn", label: "Hold", seconds: holdIn },
    { id: "exhale", label: "Out", seconds: exhale },
    { id: "holdOut", label: "Hold", seconds: holdOut },
  ].filter((p) => p.seconds > 0);

  const cycleSeconds = phases.reduce((sum, p) => sum + p.seconds, 0);
  const totalSeconds = cycleSeconds * cycles;

  const { elapsed, isRunning, isDone, hasStarted, toggle, reset } =
    useElapsedTimer(totalSeconds, { tickMs: 100 });

  /* Where are we inside the current cycle? */
  const intoCycle = elapsed % cycleSeconds;
  const cycleNumber = Math.min(Math.floor(elapsed / cycleSeconds) + 1, cycles);

  let phase = phases[0];
  let intoPhase = intoCycle;
  for (const p of phases) {
    if (intoPhase < p.seconds) {
      phase = p;
      break;
    }
    intoPhase -= p.seconds;
  }

  const phaseProgress = phase.seconds ? intoPhase / phase.seconds : 0;
  const countdown = Math.ceil(phase.seconds - intoPhase);

  /* The ring sits small between breaths and full at the top of the
     inhale; holds stay put so the pause reads as a pause. */
  let scale = 0.55;
  if (phase.id === "inhale") scale = 0.55 + 0.45 * phaseProgress;
  else if (phase.id === "holdIn") scale = 1;
  else if (phase.id === "exhale") scale = 1 - 0.45 * phaseProgress;

  return (
    <div className="runner runner_breathing">
      <div className="breathe">
        <span
          className="breathe__ring"
          style={{
            transform: `scale(${scale})`,
            /* No CSS transition: the scale is already recomputed ten
               times a second, and a transition on top of that lags
               behind the number the user is counting to. */
          }}
        />
        <div className="breathe__center">
          {isDone ? (
            <span className="breathe__phase">Done</span>
          ) : (
            <>
              <span className="breathe__phase">
                {isRunning ? phase.label : "Ready"}
              </span>
              {isRunning && (
                <span className="breathe__count">{countdown}</span>
              )}
            </>
          )}
        </div>
      </div>

      <p className="breathe__meta">
        {isDone
          ? `${cycles} breaths done.`
          : `Breath ${cycleNumber} of ${cycles} · in ${inhale}, hold ${holdIn}, out ${exhale}`}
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
        {hasStarted && (
          <button className="runner__btn" type="button" onClick={reset}>
            Reset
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

export default PacedBreathing;
