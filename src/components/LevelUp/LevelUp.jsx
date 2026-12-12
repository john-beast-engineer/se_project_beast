import { useEffect, useMemo, useRef } from "react";
import Confetti from "./Confetti.jsx";
import { BRAND } from "../../config/brand.js";
import "./LevelUp.css";

/* Read the confetti colours off the same custom properties the charts
   use, so a palette change in variables.css reaches the paper too
   instead of leaving a hardcoded copy behind to drift. */
const CONFETTI_TOKENS = [
  "--chart-workout",
  "--chart-wellness",
  "--chart-habit",
  "--color-accent",
];
const CONFETTI_FALLBACK = ["#c0564a", "#17a2c9", "#7b61d6", "#e8e8e8"];

function LevelUp({ level, onClose }) {
  const closeRef = useRef(null);

  const colors = useMemo(() => {
    try {
      const styles = window.getComputedStyle(document.documentElement);
      const read = CONFETTI_TOKENS.map((t) => styles.getPropertyValue(t).trim()).filter(Boolean);
      /* Plus a light fleck, so the burst does not read as four stripes
         of brand colour against a dark scrim. */
      return read.length ? [...read, "#f2efe9"] : CONFETTI_FALLBACK;
    } catch {
      return CONFETTI_FALLBACK;
    }
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    /* Move focus to the dismiss button: this appears unannounced, and
       a keyboard or screen reader user otherwise has no idea anything
       happened or how to get out of it. */
    closeRef.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const index = BRAND.tiers.findIndex((t) => t.id === level.id);
  const next = BRAND.tiers[index + 1];

  return (
    <div
      className="levelup"
      role="dialog"
      aria-modal="true"
      aria-labelledby="levelup-title"
      onClick={onClose}
    >
      <Confetti colors={colors} />

      <div className="levelup__card" onClick={(e) => e.stopPropagation()}>
        <p className="levelup__eyebrow">Level up</p>

        <div className="levelup__beast-frame">
          <img className="levelup__beast" src={level.image} alt="" />
        </div>

        <h2 className="levelup__title" id="levelup-title">
          {level.name}
        </h2>

        <p className="levelup__body">
          {next
            ? `Tier ${index + 1} of ${BRAND.tiers.length}. ${next.name} is next, at ${next.threshold.toLocaleString()} ${BRAND.pointsLabel}.`
            : `Top tier. There is nothing above ${level.name}.`}
        </p>

        <button
          className="levelup__btn"
          type="button"
          ref={closeRef}
          onClick={onClose}
        >
          Keep going
        </button>
      </div>
    </div>
  );
}

export default LevelUp;
