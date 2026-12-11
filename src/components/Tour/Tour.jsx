import { useState, useLayoutEffect, useCallback } from "react";
import "./Tour.css";

/* A spotlight tour. Each step names a target by data-tour attribute;
   the overlay dims everything except that element and an arrowed card
   points at it.

   The dimming is one element, not four: a transparent box sized to the
   target with a very large spread box-shadow paints everything outside
   it and nothing inside. Four separate panels around the cutout would
   need re-tiling on every scroll and leave seams. */

const CARD_WIDTH = 300;
const GAP = 14; // between the cutout and the card
const EDGE = 12; // keeps the card off the viewport edge

function Tour({ steps, onFinish }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);

  const step = steps[index];

  useLayoutEffect(() => {
    /* Re-queries every time rather than closing over one node, so a
       target that mounts late is picked up on the next measure. A
       step whose target never appears shows its card centred with no
       spotlight instead of breaking the tour. */
    const measure = () => {
      const el = document.querySelector(`[data-tour="${step.target}"]`);
      setRect(el ? el.getBoundingClientRect() : null);
    };

    /* Instant, not smooth: a smooth scroll is still moving when we
       measure, and the spotlight would land where the target used to
       be. */
    document
      .querySelector(`[data-tour="${step.target}"]`)
      ?.scrollIntoView({ block: "center", behavior: "auto" });

    measure();

    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [step.target]);

  const finish = useCallback(() => onFinish(), [onFinish]);

  const next = () => {
    if (index < steps.length - 1) setIndex((i) => i + 1);
    else finish();
  };

  const back = () => setIndex((i) => Math.max(0, i - 1));

  /* Below the target when there's room, above when there isn't, and
     horizontally clamped so it never hangs off a phone screen. */
  let cardStyle = {};
  let arrow = null;

  if (rect) {
    const roomBelow = window.innerHeight - rect.bottom;
    const placeBelow = roomBelow > 230;
    const left = Math.min(
      Math.max(rect.left + rect.width / 2 - CARD_WIDTH / 2, EDGE),
      window.innerWidth - CARD_WIDTH - EDGE,
    );

    cardStyle = placeBelow
      ? { top: rect.bottom + GAP, left }
      : { bottom: window.innerHeight - rect.top + GAP, left };

    /* The arrow tracks the target's centre, not the card's, so it
       still points at the thing when the card has been clamped. */
    const arrowLeft = Math.min(
      Math.max(rect.left + rect.width / 2 - left, 18),
      CARD_WIDTH - 18,
    );
    arrow = { placeBelow, left: arrowLeft };
  }

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label="Tour">
      {rect ? (
        <div
          className="tour__spotlight"
          style={{
            top: rect.top - 6,
            left: rect.left - 6,
            width: rect.width + 12,
            height: rect.height + 12,
          }}
        />
      ) : (
        <div className="tour__scrim" />
      )}

      <div
        className={`tour__card ${rect ? "" : "tour__card_centered"}`}
        style={rect ? cardStyle : undefined}
      >
        {arrow && (
          <span
            className={`tour__arrow ${
              arrow.placeBelow ? "tour__arrow_up" : "tour__arrow_down"
            }`}
            style={{ left: arrow.left }}
          />
        )}

        <p className="tour__step-count">
          {index + 1} of {steps.length}
        </p>
        <h3 className="tour__title">{step.title}</h3>
        <p className="tour__body">{step.body}</p>

        <div className="tour__actions">
          <button className="tour__skip" type="button" onClick={finish}>
            Skip
          </button>
          <div className="tour__nav">
            {index > 0 && (
              <button className="tour__back" type="button" onClick={back}>
                Back
              </button>
            )}
            <button className="tour__next" type="button" onClick={next}>
              {index === steps.length - 1 ? "Got it" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Tour;
