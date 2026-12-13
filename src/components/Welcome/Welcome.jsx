import { BRAND } from "../../config/brand.js";
import {
  XP_PER_WORKOUT,
  XP_PER_WELLNESS,
  XP_PER_HABIT,
  XP_PER_REQUIRED_HABIT,
} from "../../utils/xp.js";
import "./Welcome.css";

/* Signing up used to drop you straight onto a dashboard of zeroes with
   the tour already running. Two things were wrong with that. The tour
   explains the furniture before you have any reason to care about it,
   and arriving at an empty dashboard makes the app look like it has
   nothing in it, when really you just have not done anything yet.

   So this sits in between: it names where you start, says plainly what
   moves you, and gives three things to do today. The tour is offered
   here rather than forced, which also means the person who wants to
   get straight to a workout can. */
function Welcome({ user, onContinue }) {
  const firstTier = BRAND.tiers[0];
  const nextTier = BRAND.tiers[1];
  const firstName = String(user?.name || "").trim().split(/\s+/)[0];

  const steps = [
    {
      title: "Log one workout",
      detail: "Build it from the exercise library, or save your own.",
      xp: XP_PER_WORKOUT,
    },
    {
      title: "Run one wellness tool",
      detail: "Two minutes of paced breathing counts. So does a reframe.",
      xp: XP_PER_WELLNESS,
    },
    {
      title: "Set your habits and tick one",
      detail: `Water, bedtime, journal, exercise. Worth ${XP_PER_REQUIRED_HABIT} each once you mark one required.`,
      xp: XP_PER_HABIT,
    },
  ];

  return (
    <div className="welcome">
      <div className="welcome__card">
        <div className="welcome__beast-frame">
          <img className="welcome__beast" src={firstTier.image} alt="" />
        </div>

        <h1 className="welcome__title">
          {firstName ? `${firstName}, you're in.` : "You're in."}
        </h1>

        <p className="welcome__lede">
          You start as a <strong>{firstTier.name}</strong>. Everybody does.
          {nextTier
            ? ` ${nextTier.name} takes ${nextTier.needs.workouts / XP_PER_WORKOUT} workouts, ${nextTier.needs.wellness / XP_PER_WELLNESS} wellness sessions and ${nextTier.needs.habits} habit points. All three, not whichever is easiest.`
            : ""}
        </p>

        <ol className="welcome__steps">
          {steps.map((step, i) => (
            <li className="welcome__step" key={step.title}>
              <span className="welcome__step-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="welcome__step-text">
                <span className="welcome__step-title">{step.title}</span>
                <span className="welcome__step-detail">{step.detail}</span>
              </span>
              <span className="welcome__step-xp">
                +{step.xp} {BRAND.pointsLabel}
              </span>
            </li>
          ))}
        </ol>

        <div className="welcome__actions">
          <button
            className="welcome__btn welcome__btn_primary"
            type="button"
            onClick={() => onContinue(true)}
          >
            Show me around
          </button>
          <button
            className="welcome__btn"
            type="button"
            onClick={() => onContinue(false)}
          >
            I'll look around myself
          </button>
        </div>
      </div>
    </div>
  );
}

export default Welcome;
