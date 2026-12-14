import { useEffect } from "react";
import { BRAND } from "../../config/brand.js";
import "./BeastInfo.css";

/* What the animal is, and what its phase asks of you.
 *
 * Shows every tier rather than only the one you hold, because the
 * ladder is the motivation: seeing that Rhino is about moving fast
 * and Elephant is about everything at once gives the climb a shape.
 * The one you are on is marked; the rest are there to be wanted. */

function BeastInfo({ levelId, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="beast-info" onClick={onClose}>
      <div
        className="beast-info__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="beast-info-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="beast-info__head">
          <h2 className="beast-info__title" id="beast-info-title">
            The four beasts
          </h2>
          <button
            className="beast-info__close"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </header>

        <p className="beast-info__lede">
          Four phases, each one four weeks. You climb in order because
          skipping a phase is what causes the injuries.
        </p>

        <ol className="beast-info__list">
          {BRAND.tiers.map((tier) => {
            const isHere = tier.id === levelId;
            return (
              <li
                key={tier.id}
                className={`beast-info__tier ${
                  isHere ? "beast-info__tier_here" : ""
                }`}
                aria-current={isHere ? "true" : undefined}
              >
                <img src={tier.image} alt="" className="beast-info__art" />
                <div className="beast-info__body">
                  <h3 className="beast-info__name">
                    {tier.name}
                    {isHere && (
                      <span className="beast-info__you">You are here</span>
                    )}
                  </h3>
                  <p className="beast-info__phase">{tier.phase}</p>
                  <p className="beast-info__text">{tier.beast}</p>
                  <p className="beast-info__text beast-info__text_asks">
                    {tier.asks}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default BeastInfo;
