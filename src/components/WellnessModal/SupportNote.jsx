import { useState } from "react";
import "./SupportNote.css";

/* Shown on the activities that touch cravings, slips and acute
   distress.

   Collapsed by default and plainly worded. The men's help-seeking
   literature is consistent on two things: signposting to real support
   is itself one of the techniques that works, and a wall of clinical
   hedging is what makes men close the app. So this is one line and a
   number, not a disclaimer block. */
function SupportNote() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="support-note">
      <button
        className="support-note__toggle"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
      >
        This is a tool, not treatment {isOpen ? "▲" : "▼"}
      </button>

      {isOpen && (
        <div className="support-note__body">
          <p>
            These work as skills for holding a line you&apos;ve already
            decided on. They&apos;re not a substitute for a doctor, a
            therapist, or a program — and reaching for one of those is the
            same kind of move as asking a coach to check your form.
          </p>
          <ul className="support-note__list">
            <li>
              <strong>988</strong> — Suicide &amp; Crisis Lifeline, call or
              text, 24/7
            </li>
            <li>
              <strong>1-800-662-4357</strong> — SAMHSA national helpline, free
              and confidential, 24/7
            </li>
          </ul>
          <p className="support-note__small">
            If you&apos;re in immediate danger, call 911.
          </p>
        </div>
      )}
    </div>
  );
}

export default SupportNote;
