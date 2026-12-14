import { useState } from "react";
import { BRAND } from "../../config/brand.js";
import BeastInfo from "../BeastInfo/BeastInfo.jsx";
import "./BeastCard.css";

/* The character sheet: who you are, one bar for the climb, a thin bar
   per pillar underneath it, and the career numbers along the bottom.

   The big bar answers "how close am I", which is the question people
   actually open the app with. The three thin ones answer "close on
   what", which used to be three bars of equal weight — and at equal
   weight nothing was the answer, just three things to read. */

function Bar({ percent, size = "sm", dim = false }) {
  return (
    <div
      className={`beast-card__bar beast-card__bar_${size} ${
        dim ? "beast-card__bar_dim" : ""
      }`}
    >
      <div
        className="beast-card__bar-fill"
        style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
      />
    </div>
  );
}

function BeastCard({ level, progress, heldBack, stats }) {
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const tierNumber = BRAND.tiers.findIndex((t) => t.id === level.id) + 1;
  const toGo = Math.round(progress.shortfall);

  return (
    <section className="beast-card" data-tour="beast">
      <header className="beast-card__id">
        <img src={level.image} alt="" className="beast-card__art" />
        <div className="beast-card__name-plate">
          <h2 className="beast-card__name">{level.name}</h2>
          <p className="beast-card__level">
            Level {tierNumber} of {BRAND.tiers.length}
          </p>
        </div>
        {/* Sits with the name rather than floating in a corner: it
            answers a question about the beast, so it belongs beside
            the beast. */}
        <button
          className="beast-card__info"
          type="button"
          onClick={() => setIsInfoOpen(true)}
          aria-label={`What ${level.name} means`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="9.2" />
            <path d="M4.6 12c1.9-2.6 4.4-3.9 7.4-3.9s5.5 1.3 7.4 3.9c-1.9 2.6-4.4 3.9-7.4 3.9S6.5 14.6 4.6 12Z" />
            <circle cx="12" cy="12" r="1.9" />
          </svg>
        </button>
      </header>

      {isInfoOpen && (
        <BeastInfo levelId={level.id} onClose={() => setIsInfoOpen(false)} />
      )}

      {/* The climb. Full-width and twice the weight of anything under
          it, because it is the one number people came to see. */}
      {progress.next ? (
        <div className="beast-card__climb">
          <div className="beast-card__climb-head">
            <span className="beast-card__climb-label">
              Toward {progress.next.name}
            </span>
            <span className="beast-card__climb-count">
              {Math.round(progress.total).toLocaleString()}
              <span className="beast-card__climb-of">
                /{progress.threshold.toLocaleString()}
              </span>
            </span>
          </div>
          <Bar
            size="lg"
            percent={(progress.total / progress.threshold) * 100}
          />
          {heldBack ? (
            <p className="beast-card__held">
              You have earned {heldBack.name}. It unlocks when every habit
              you marked required is back on track.
            </p>
          ) : (
            toGo > 0 && (
              <p className="beast-card__to-go">
                {toGo.toLocaleString()} {BRAND.pointsLabel} to go
              </p>
            )
          )}
        </div>
      ) : (
        <p className="beast-card__maxed">
          Top tier. Nothing above this one.
        </p>
      )}

      <div className="beast-card__pillars">
        {/* Each pillar lays its three cells straight into the grid on
            the wrapper, so the labels, the bars and the counts line up
            as columns down the card rather than each row sizing
            itself. */}
        {progress.categories.map((c) => (
          <div className="beast-card__pillar" key={c.key}>
            <span className="beast-card__pillar-label">
              {c.label}
              {c.optional && (
                <span className="beast-card__pillar-tag">optional</span>
              )}
            </span>
            <span className="beast-card__pillar-count">
              {c.isFull ? (
                <span className="beast-card__pillar-done">Done</span>
              ) : (
                <>
                  {Math.round(c.have).toLocaleString()}
                  <span className="beast-card__pillar-of">
                    /{c.need.toLocaleString()}
                  </span>
                </>
              )}
            </span>
            <Bar percent={c.percent} dim={c.optional && !c.isFull} />
          </div>
        ))}
      </div>

      {/* The career line. Nothing here feeds ranking — it is the back
          of the card, there to show the work adding up. */}
      <dl className="beast-card__stats">
        <div className="beast-card__stat">
          <dt>Sessions</dt>
          <dd>{stats.sessions.toLocaleString()}</dd>
        </div>
        <div className="beast-card__stat">
          <dt>Days active</dt>
          <dd>{stats.daysActive.toLocaleString()}</dd>
        </div>
        <div className="beast-card__stat">
          <dt>Streak</dt>
          <dd>{stats.streak.toLocaleString()}</dd>
        </div>
      </dl>
    </section>
  );
}

export default BeastCard;
