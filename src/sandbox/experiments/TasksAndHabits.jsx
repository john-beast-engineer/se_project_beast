import { useState } from "react";
import HabitIcon from "../../components/HabitIcon/HabitIcon.jsx";
import "./TasksAndHabits.css";

export const title = "Tasks and habits";
export const note =
  "Three ways to fit a task list next to habits. Switch between them with the same content in each, and see which one you would actually open. Nothing is saved.";

/* The difference the layouts are really testing: a habit recurs and
   is scored, a task happens once and then should leave. Mixing them
   means one list where half the rows come back tomorrow and half are
   gone forever, and the user has to remember which is which. */

const HABITS = [
  { id: "h1", name: "Drink 8+ cups of water", icon: "water", done: true },
  { id: "h2", name: "Lights out by eleven", icon: "bedtime", done: false },
  { id: "h3", name: "Protein at every meal", icon: "leaf", done: true },
];

const TASKS = [
  { id: "t1", name: "Mow the lawn", icon: "mower", done: false },
  { id: "t2", name: "Drop the dry cleaning", icon: "shirt", done: false },
  { id: "t3", name: "Pay the car insurance", icon: "money", done: true },
];

const LAYOUTS = [
  {
    id: "separate",
    label: "Two tabs",
    blurb:
      "Habits stay exactly as they are. Tasks get their own tab. Nothing about scoring changes, and a task can never be mistaken for something that counts toward a tier.",
  },
  {
    id: "sections",
    label: "One tab, two sections",
    blurb:
      "Habits tab gains a Tasks section underneath. One place to open, but the line between scored and unscored has to be carried by a heading.",
  },
  {
    id: "merged",
    label: "One Routine list",
    blurb:
      "Rename the tab Routine and mix them. Shortest to check off, but the list is half permanent and half disposable, and only the badge tells you which.",
  },
];

function Row({ item, kind, onToggle, showBadge }) {
  return (
    <button
      type="button"
      className={`tah__row ${item.done ? "tah__row_done" : ""}`}
      onClick={() => onToggle(kind, item.id)}
      aria-pressed={item.done}
    >
      <span className="tah__icon">
        <HabitIcon name={item.icon} />
      </span>
      <span className="tah__name">{item.name}</span>
      {showBadge && (
        <span className={`tah__badge tah__badge_${kind}`}>
          {kind === "habit" ? "1 XP" : "no XP"}
        </span>
      )}
      <span className="tah__check" aria-hidden="true">
        {item.done ? "✓" : ""}
      </span>
    </button>
  );
}

function TasksAndHabits() {
  const [layout, setLayout] = useState("separate");
  const [tab, setTab] = useState("habits");
  const [habits, setHabits] = useState(HABITS);
  const [tasks, setTasks] = useState(TASKS);

  const toggle = (kind, id) => {
    const update = (list) =>
      list.map((x) => (x.id === id ? { ...x, done: !x.done } : x));
    if (kind === "habit") setHabits(update);
    else setTasks(update);
  };

  const current = LAYOUTS.find((l) => l.id === layout);

  return (
    <div className="tah">
      <div className="tah__switch">
        {LAYOUTS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`tah__switch-btn ${
              l.id === layout ? "tah__switch-btn_active" : ""
            }`}
            onClick={() => setLayout(l.id)}
          >
            {l.label}
          </button>
        ))}
      </div>
      <p className="tah__blurb">{current.blurb}</p>

      <div className="tah__phone">
        {layout === "separate" && (
          <>
            <div className="tah__tabs">
              <button
                type="button"
                className={`tah__tab ${tab === "habits" ? "tah__tab_on" : ""}`}
                onClick={() => setTab("habits")}
              >
                Habits
              </button>
              <button
                type="button"
                className={`tah__tab ${tab === "tasks" ? "tah__tab_on" : ""}`}
                onClick={() => setTab("tasks")}
              >
                Tasks
              </button>
            </div>
            {(tab === "habits" ? habits : tasks).map((item) => (
              <Row
                key={item.id}
                item={item}
                kind={tab === "habits" ? "habit" : "task"}
                onToggle={toggle}
              />
            ))}
          </>
        )}

        {layout === "sections" && (
          <>
            <h4 className="tah__heading">Habits</h4>
            {habits.map((h) => (
              <Row key={h.id} item={h} kind="habit" onToggle={toggle} />
            ))}
            <h4 className="tah__heading">Tasks</h4>
            {tasks.map((t) => (
              <Row key={t.id} item={t} kind="task" onToggle={toggle} />
            ))}
          </>
        )}

        {layout === "merged" && (
          <>
            <h4 className="tah__heading">Routine</h4>
            {[
              ...habits.map((h) => ["habit", h]),
              ...tasks.map((t) => ["task", t]),
            ].map(([kind, item]) => (
              <Row
                key={item.id}
                item={item}
                kind={kind}
                onToggle={toggle}
                showBadge
              />
            ))}
          </>
        )}
      </div>

      <p className="tah__footnote">
        The question each one answers differently: tomorrow morning, which
        of these rows should be unticked and waiting, and which should be
        gone?
      </p>
    </div>
  );
}

export default TasksAndHabits;
