import { useState, useEffect, useRef, useCallback } from "react";

/* Shared clock for the three timed runners.

   Elapsed time is derived from a start timestamp on one interval, not
   accumulated by adding to a counter each tick. An accumulator drifts
   — every tick fires a little late and the error compounds — and it
   stalls when the tab is backgrounded, so returning to the app would
   show a pacer frozen where you left it. Deriving from a timestamp
   recalculates the true position instead.

   The run is stopped inside the interval callback rather than by an
   effect watching for completion: setState in an effect body causes a
   cascading render, and the callback already knows the moment it
   crosses the line.

   offsetRef banks how far in we were when paused, so resuming picks
   up rather than restarting. It is written only in the tick callback
   and in handlers — never during render, which would make the value
   read on a render React hasn't committed. */
export function useElapsedTimer(totalSeconds, { tickMs = 250 } = {}) {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const offsetRef = useRef(0);

  useEffect(() => {
    if (!isRunning) return undefined;

    const base = Date.now() - offsetRef.current * 1000;
    const id = setInterval(() => {
      const next = (Date.now() - base) / 1000;

      if (next >= totalSeconds) {
        offsetRef.current = totalSeconds;
        setElapsed(totalSeconds);
        setIsRunning(false);
      } else {
        offsetRef.current = next;
        setElapsed(next);
      }
    }, tickMs);

    return () => clearInterval(id);
  }, [isRunning, totalSeconds, tickMs]);

  const toggle = useCallback(() => setIsRunning((v) => !v), []);
  const start = useCallback(() => setIsRunning(true), []);
  const reset = useCallback(() => {
    offsetRef.current = 0;
    setIsRunning(false);
    setElapsed(0);
  }, []);

  return {
    elapsed,
    isRunning,
    isDone: elapsed >= totalSeconds,
    hasStarted: elapsed > 0,
    toggle,
    start,
    reset,
  };
}
