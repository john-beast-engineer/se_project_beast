import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCheckIns,
  saveCheckIn,
  getWorkoutCompletions,
  getWellnessCompletions,
  getHabitCheckins,
} from "../../utils/storage.js";
import {
  toDateKey,
  weekStartKey,
  windowEndingAt,
  formatShortDate,
} from "../../utils/dates.js";
import "./CheckIn.css";

/* The three scales are the soft data. A habit tick says you did the
   thing; it cannot say the week cost you more than it was worth, and
   that is the part worth catching early. Hunger runs the way a coach
   reads it: hungry all week usually means the deficit is too steep,
   not that somebody lacks discipline. */
const SCALES = [
  { key: "energy", label: "Energy", low: "Running on empty", high: "Full tank" },
  { key: "hunger", label: "Hunger", low: "Hungry a lot", high: "Rarely hungry" },
  { key: "sleep", label: "Sleep", low: "Barely slept", high: "Slept well" },
];

function CheckIn() {
  const navigate = useNavigate();
  const week = weekStartKey();
  /* Memoised because this is in the effect's dependency list, and a
     fresh array every render re-runs the effect, which sets state,
     which renders again. The loop is silent: the page just fetches
     forever. */
  const days = useMemo(() => windowEndingAt(toDateKey(), 7), []);

  const [answers, setAnswers] = useState({ energy: 0, hunger: 0, sleep: 0 });
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");
  const [wins, setWins] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState("");

  /* Wins first, which is the order the coaching rhythm asks for and
     the opposite of what a form usually does. Somebody should see
     what they did before they rate how it felt. */
  useEffect(() => {
    Promise.all([
      getWorkoutCompletions().catch(() => []),
      getWellnessCompletions().catch(() => []),
      getHabitCheckins().catch(() => []),
      getCheckIns().catch(() => []),
    ]).then(([workouts, wellness, ticks, checkIns]) => {
      const inWeek = (iso) => days.includes(toDateKey(new Date(iso)));
      setWins({
        workouts: workouts.filter((w) => inWeek(w.completedAt)).length,
        wellness: wellness.filter((w) => inWeek(w.completedAt)).length,
        habits: ticks.filter((t) => days.includes(t.date)).length,
      });

      /* Already filled in this week: load it so this reads as editing
         the week rather than starting a second one. */
      const existing = checkIns.find((c) => c.weekStart === week);
      if (existing) {
        setAnswers({
          energy: existing.energy,
          hunger: existing.hunger,
          sleep: existing.sleep,
        });
        setWeight(existing.weight == null ? "" : String(existing.weight));
        setNote(existing.note ?? "");
      }
    });
  }, [week, days]);

  const complete = SCALES.every((s) => answers[s.key] > 0);

  const submit = () => {
    if (!complete || isSaving) return;
    setIsSaving(true);
    setError("");
    saveCheckIn({
      weekStart: week,
      ...answers,
      weight: weight.trim() === "" ? null : Number(weight),
      note: note.trim(),
    })
      .then(() => setIsDone(true))
      .catch(() => {
        setIsSaving(false);
        setError("Couldn't save that. Your answers are still here, try again.");
      });
  };

  if (isDone) {
    return (
      <main className="checkin">
        <div className="checkin__done">
          <h1 className="checkin__title">Logged.</h1>
          <p className="checkin__lede">
            That's the week closed out. Pick one thing to focus on next week
            and keep the rest steady.
          </p>
          <button
            className="checkin__btn checkin__btn_primary"
            type="button"
            onClick={() => navigate("/")}
          >
            Back to the dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="checkin">
      <header className="checkin__head">
        <h1 className="checkin__title">How was your week?</h1>
        <p className="checkin__lede">
          Week of {formatShortDate(week)}. Takes about twenty seconds.
        </p>
      </header>

      {wins && (
        <div className="checkin__wins">
          <p className="checkin__wins-label">What you did</p>
          <ul className="checkin__wins-list">
            <li>
              <b>{wins.workouts}</b> workout{wins.workouts === 1 ? "" : "s"}
            </li>
            <li>
              <b>{wins.wellness}</b> wellness
            </li>
            <li>
              <b>{wins.habits}</b> habit tick{wins.habits === 1 ? "" : "s"}
            </li>
          </ul>
        </div>
      )}

      {SCALES.map((s) => (
        <div className="checkin__scale" key={s.key}>
          <p className="checkin__scale-label">{s.label}</p>
          <div className="checkin__dots" role="group" aria-label={s.label}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`checkin__dot ${
                  answers[s.key] === n ? "checkin__dot_on" : ""
                }`}
                aria-pressed={answers[s.key] === n}
                aria-label={`${s.label} ${n} of 5`}
                onClick={() =>
                  setAnswers((current) => ({ ...current, [s.key]: n }))
                }
              >
                {n}
              </button>
            ))}
          </div>
          <div className="checkin__ends">
            <span>{s.low}</span>
            <span>{s.high}</span>
          </div>
        </div>
      ))}

      <div className="checkin__optional">
        <label className="checkin__field">
          <span className="checkin__field-label">
            Weight <span className="checkin__optional-tag">optional</span>
          </span>
          <input
            className="checkin__input"
            type="number"
            inputMode="decimal"
            value={weight}
            placeholder="Leave blank if you'd rather not"
            onChange={(e) => setWeight(e.target.value)}
          />
        </label>

        <label className="checkin__field">
          <span className="checkin__field-label">
            What got in the way?{" "}
            <span className="checkin__optional-tag">optional</span>
          </span>
          <input
            className="checkin__input"
            type="text"
            maxLength={500}
            value={note}
            placeholder="One line is plenty"
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
      </div>

      {error && <p className="checkin__error">{error}</p>}

      <div className="checkin__actions">
        <button
          className="checkin__btn"
          type="button"
          onClick={() => navigate("/")}
        >
          Not now
        </button>
        <button
          className="checkin__btn checkin__btn_primary"
          type="button"
          disabled={!complete || isSaving}
          onClick={submit}
        >
          {isSaving ? "Saving…" : "Save the week"}
        </button>
      </div>
    </main>
  );
}

export default CheckIn;
