import { useEffect, useRef } from "react";
import PacedBreathing from "../WellnessRunners/PacedBreathing.jsx";
import WrittenPrompts from "../WellnessRunners/WrittenPrompts.jsx";
import Sorter from "../WellnessRunners/Sorter.jsx";
import UrgeTimer from "../WellnessRunners/UrgeTimer.jsx";
import Picker from "../WellnessRunners/Picker.jsx";
import Checklist from "../WellnessRunners/Checklist.jsx";
import Countdown from "../WellnessRunners/Countdown.jsx";
import SupportNote from "./SupportNote.jsx";
import "./WellnessModal.css";

/* One runner per activity kind. Adding a kind means adding a row here
   and a component — the modal itself stays out of it. */
const RUNNERS = {
  "paced-breathing": PacedBreathing,
  written: WrittenPrompts,
  sorter: Sorter,
  "urge-timer": UrgeTimer,
  picker: Picker,
  checklist: Checklist,
  countdown: Countdown,
};

function WellnessModal({ activity, onClose, onComplete }) {
  /* Time in the activity is tracked quietly rather than with a visible
     timer. Every runner now has its own clock where one matters, and a
     second clock beside it just competes for attention. */
  const openedAt = useRef(null);

  /* Stamped on mount rather than at useRef(Date.now()): calling a
     clock during render is impure, and nothing renders this value —
     it is only read when the activity is marked complete. */
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const finish = () =>
    onComplete(
      openedAt.current
        ? Math.round((Date.now() - openedAt.current) / 1000)
        : 0,
    );

  const Runner = RUNNERS[activity.kind];

  return (
    <div className="wellness-modal" onClick={onClose}>
      <div
        className="wellness-modal__container"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="wellness-modal__close"
          type="button"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <h2 className="wellness-modal__title">{activity.name}</h2>
        <p className="wellness-modal__use-when">
          For when {activity.useWhen}
        </p>
        <p className="wellness-modal__description">{activity.description}</p>

        {Runner ? (
          <Runner config={activity.config} onComplete={finish} />
        ) : (
          <p className="wellness-modal__description">
            This one isn&apos;t built yet.
          </p>
        )}

        {/* Always reachable, even partway through — the point is to be
            able to stop and still have it count. */}
        <button
          className="wellness-modal__complete"
          type="button"
          onClick={finish}
        >
          Mark Complete
        </button>

        {activity.needsSupport && <SupportNote />}
      </div>
    </div>
  );
}

export default WellnessModal;
