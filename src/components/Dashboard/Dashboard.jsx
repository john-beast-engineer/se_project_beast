import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import XpBar from "../XpBar/XpBar.jsx";
import RatioChart from "../RatioChart/RatioChart.jsx";
import CompletionModal from "../CompletionModal/CompletionModal.jsx";
import HabitRatio from "../HabitRatio/HabitRatio.jsx";
import Tour from "../Tour/Tour.jsx";
import LevelUp from "../LevelUp/LevelUp.jsx";
import {
  getWorkoutCompletions,
  deleteWorkoutCompletion,
  getWellnessCompletions,
  getHabits,
  getHabitCheckins,
} from "../../utils/storage.js";
import { findActivityById } from "../../utils/wellnessActivities.js";
import {
  categoryXp,
  getCategoryProgress,
  formatDuration,
  XP_PER_WORKOUT,
} from "../../utils/xp.js";
import { recordTierAndDetectPromotion } from "../../utils/levelUp.js";
import { TOUR_SEEN_KEY } from "../../utils/localData.js";
import { getCheckIns } from "../../utils/storage.js";
import { weekStartKey } from "../../utils/dates.js";
import { getGrantedLevel, getHeldBack } from "../../utils/tierGate.js";
import { formatShortDate } from "../../utils/dates.js";
import { BRAND } from "../../config/brand.js";
import "./Dashboard.css";



function Dashboard({ isLoggedIn }) {
  const [workoutCompletions, setWorkoutCompletions] = useState([]);
  const [wellnessCompletions, setWellnessCompletions] = useState([]);
  const [habits, setHabits] = useState([]);
  const [habitCheckins, setHabitCheckins] = useState([]);
  const [selectedCompletion, setSelectedCompletion] = useState(null);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [celebration, setCelebration] = useState(null);
  const [checkInDue, setCheckInDue] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return undefined;

    let cancelled = false;

    /* Settled together rather than as four independent chains, because
       the tier check below is only meaningful once every count is in.
       Run against a half-loaded dashboard it reads tier 0 for
       everybody and then "promotes" each returning user back to the
       tier they already had, on every single visit.

       This also fixes the tour, which used to open the moment workouts
       landed and so could point at an XP bar still missing its
       wellness and habit totals. */
    Promise.all([
      getWorkoutCompletions().catch(() => []),
      getWellnessCompletions().catch(() => []),
      getHabits().catch(() => []),
      getHabitCheckins().catch(() => []),
      getCheckIns().catch(() => []),
    ])
      .then(([workouts, wellness, habitList, checkins, weeklyCheckIns]) => {
        if (cancelled) return;

        setWorkoutCompletions(workouts);
        setWellnessCompletions(wellness);
        setHabits(habitList);
        setHabitCheckins(checkins);

        /* The granted tier, so the confetti fires when the gate opens
           rather than when the XP lands. Someone held at Wolf with
           Rhino's XP has not been promoted yet, and telling them they
           have would be a lie they can see through by looking at the
           beast above it. */
        const level = getGrantedLevel({
          workoutCompletions: workouts,
          wellnessCompletions: wellness,
          habits: habitList,
          habitCheckins: checkins,
        });
        const promoted = recordTierAndDetectPromotion(level.id);
        if (promoted) setCelebration(promoted);

        /* Every tick counts toward XP, so habit check-ins are fetched
           whole rather than windowed. */
        /* Due means this week has no check-in yet. Asked once on the
           dashboard rather than nagged: a prompt that reappears every
           visit stops being a prompt and becomes wallpaper. */
        const thisWeek = weekStartKey();
        setCheckInDue(!weeklyCheckIns.some((c) => c.weekStart === thisWeek));

        if (!localStorage.getItem(TOUR_SEEN_KEY)) setIsTourOpen(true);
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);

  /* XP is counted off completion records, so repeating a workout earns
     it again — the old boolean could only ever be worth 50 once. */
  /* Kept apart rather than summed. A single total cannot tell "eight
     workouts and nothing else" from a balanced month, and that is
     exactly the distinction ranking now turns on. */
  const pillars = categoryXp({
    workoutCount: workoutCompletions.length,
    wellnessCount: wellnessCompletions.length,
    habits,
    habitCheckins,
  });
  /* What the user actually holds. Filling the quotas buys a tier;
     keeping the habits they marked required is what releases anything
     above Resilient Wolf. Worked out before progress, because the
     bars count from the tier held rather than the one earned. */
  const grantedLevel = getGrantedLevel({
    workoutCompletions,
    wellnessCompletions,
    habits,
    habitCheckins,
  });
  const progress = getCategoryProgress(pillars, grantedLevel);
  const heldBack = getHeldBack({
    grantedLevel,
    workoutCompletions,
    wellnessCompletions,
    habits,
    habitCheckins,
  });

  /* Removes the record of a run, not the workout itself. The workout
     lives in Saved and is untouched. */
  const closeTour = () => {
    localStorage.setItem(TOUR_SEEN_KEY, "1");
    setIsTourOpen(false);
  };

  const tourSteps = [
    {
      target: "beast",
      title: "This is you",
      body: `${progress.level.name}, the first of four. Every workout, wellness session and habit you log moves you up.`,
    },
    {
      target: "xp",
      title: "Your climb",
      body: progress.next
        ? `Workouts and wellness have minimums you have to meet. Habits are optional and count toward the rest, so keeping them gets you to ${progress.next.name} sooner.`
        : "You're at the top tier. Every bar stays full.",
    },
    {
      target: "pillars",
      title: "Two pillars",
      body: "Body and mind. Build a workout on one side, take a wellness session on the other. Both count toward the same climb.",
    },
    {
      target: "balance",
      title: "Where you stand",
      body: "How your training splits between the two pillars, and whether your daily habits are holding up today, this week and this month.",
    },
    {
      target: "nav",
      title: "Everything lives down here",
      body: "Workout, Wellness and Habits. Habits reset every day — tick them off as you go and they add up.",
    },
  ];

  const handleDeleteCompletion = (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Remove this from your history?")) return;
    deleteWorkoutCompletion(id)
      .then(() => {
        setWorkoutCompletions((current) => current.filter((c) => c._id !== id));
      })
      .catch(console.error);
  };

  return (
    <main className="dashboard">
      <section className="dashboard__beast" data-tour="beast">
        <img
          src={grantedLevel.image}
          alt={grantedLevel.name}
          className="dashboard__beast-art"
        />
        <h2 className="dashboard__beast-name">{grantedLevel.name}</h2>
        {heldBack ? (
          <p className="dashboard__held">
            You have the {BRAND.pointsLabel} for {heldBack.name}. It unlocks
            when every habit you marked required is on track.
          </p>
        ) : progress.next ? (
          <p className="dashboard__beast-next">
            {Math.round(progress.total).toLocaleString()} of{" "}
            {progress.threshold.toLocaleString()} {BRAND.pointsLabel} toward{" "}
            {progress.next.name}
          </p>
        ) : null}
      </section>

      {checkInDue && (
        <Link className="dashboard__checkin" to="/check-in">
          <span className="dashboard__checkin-text">
            <strong>How did this week go?</strong>
            Twenty seconds on energy, hunger and sleep.
          </span>
          <span className="dashboard__checkin-go" aria-hidden="true">
            &rsaquo;
          </span>
        </Link>
      )}

      {/* One bar per pillar. A single bar would read as "nearly there"
          to somebody who has maxed two and not started the third,
          which is the one state this needs to make obvious. */}
      <div className="dashboard__pillars-progress" data-tour="xp">
        {/* Says what is left and that habits are not the only way to
            find it, so nobody reads the optional bar as a toll. */}
        {progress.next && progress.shortfall > 0 && (
          <p className="dashboard__pillars-total">
            {Math.round(progress.shortfall)} {BRAND.pointsLabel} to go. Habits
            count toward it, or{" "}
            {Math.ceil(progress.shortfall / XP_PER_WORKOUT)} more workout
            {Math.ceil(progress.shortfall / XP_PER_WORKOUT) === 1 ? "" : "s"}.
          </p>
        )}

        {progress.categories.map((c) => (
          <div
            key={c.key}
            className={`dashboard__pillar ${c.isFull ? "dashboard__pillar_full" : ""}`}
          >
            <div className="dashboard__pillar-head">
              <span className="dashboard__pillar-label">
                {c.label}
                {c.optional && (
                  <span className="dashboard__pillar-optional">optional</span>
                )}
              </span>
              <span className="dashboard__pillar-count">
                {c.isFull
                  ? "Done"
                  : `${Math.round(c.have)} / ${c.need} ${BRAND.pointsLabel}`}
              </span>
            </div>
            <XpBar current={c.current} max={c.max} showLabel={false} />
          </div>
        ))}
      </div>

      <nav className="dashboard__tiles" data-tour="pillars">
        <NavLink
          to="/workout"
          className="dashboard__tile dashboard__tile_workout"
        >
          <span className="dashboard__tile-label">Workout</span>
        </NavLink>
        <NavLink
          to="/wellness"
          className="dashboard__tile dashboard__tile_wellness"
        >
          <span className="dashboard__tile-label">Wellness</span>
        </NavLink>
      </nav>

      {/* Balance, workout history and wellness history share one row.
          The grid reflows by available width rather than at named
          breakpoints: three columns on a desktop, two on a tablet, one
          on a phone, with no magic numbers to keep in sync. */}
      <div className="dashboard__split">
        <section className="dashboard__panel" data-tour="balance">
          <h2 className="dashboard__heading">Your balance</h2>
          {!isLoggedIn ? (
            <p className="dashboard__prompt">
              {BRAND.copy.loginToTrackWorkouts}
            </p>
          ) : (
            <>
              <RatioChart
                segments={[
                  {
                    id: "workout",
                    label: "Workouts",
                    value: workoutCompletions.length,
                    color: "var(--chart-workout)",
                  },
                  {
                    id: "wellness",
                    label: "Wellness",
                    value: wellnessCompletions.length,
                    color: "var(--chart-wellness)",
                  },
                  {
                    id: "habit",
                    label: "Habits",
                    value: habitCheckins.length,
                    color: "var(--chart-habit)",
                  },
                ]}
                emptyText="Complete a workout, a wellness activity or a habit and your balance shows up here."
              />
              <HabitRatio habits={habits} checkins={habitCheckins} />
            </>
          )}
        </section>

        <section className="dashboard__panel">
          <h2 className="dashboard__heading">
            {BRAND.copy.completedWorkoutsHeading}
          </h2>
          {!isLoggedIn ? (
            <p className="dashboard__prompt">
              {BRAND.copy.loginToTrackWorkouts}
            </p>
          ) : workoutCompletions.length === 0 ? (
            <p className="dashboard__prompt">{BRAND.copy.noWorkoutsYet}</p>
          ) : (
            <ul className="dashboard__list dashboard__list_scroll">
              {workoutCompletions.map((completion) => (
                <li key={completion._id}>
                  <div
                    className="dashboard__history-item"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedCompletion(completion)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedCompletion(completion);
                      }
                    }}
                  >
                    <span className="dashboard__history-name">
                      {completion.workoutName}
                    </span>
                    <span className="dashboard__history-meta">
                      {formatShortDate(completion.completedAt)}
                      {completion.durationSeconds != null
                        ? ` · ${formatDuration(completion.durationSeconds)}`
                        : ""}
                    </span>
                    <button
                      className="dashboard__history-delete"
                      type="button"
                      aria-label={`Remove ${completion.workoutName} from history`}
                      onClick={(e) => handleDeleteCompletion(e, completion._id)}
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard__panel">
          <h2 className="dashboard__heading">
            {BRAND.copy.completedWellnessHeading}
          </h2>
          {!isLoggedIn ? (
            <p className="dashboard__prompt">
              {BRAND.copy.loginToTrackWellness}
            </p>
          ) : wellnessCompletions.length === 0 ? (
            <p className="dashboard__prompt">{BRAND.copy.noWellnessYet}</p>
          ) : (
            <ul className="dashboard__list dashboard__list_scroll">
              {wellnessCompletions.map((completion) => {
                const activity = findActivityById(completion.activityId);
                return (
                  <li key={completion._id} className="dashboard__wellness-item">
                    <span className="dashboard__wellness-name">
                      {activity ? activity.name : "Unknown activity"}
                    </span>
                    <span className="dashboard__wellness-date">
                      {formatShortDate(completion.completedAt)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {isLoggedIn && (
        <button
          className="dashboard__replay-tour"
          type="button"
          onClick={() => setIsTourOpen(true)}
        >
          Show me around
        </button>
      )}

      {selectedCompletion && (
        <CompletionModal
          completion={selectedCompletion}
          onClose={() => setSelectedCompletion(null)}
        />
      )}

      {isTourOpen && <Tour steps={tourSteps} onFinish={closeTour} />}

      {celebration && (
        <LevelUp level={celebration} onClose={() => setCelebration(null)} />
      )}
    </main>
  );
}

export default Dashboard;
