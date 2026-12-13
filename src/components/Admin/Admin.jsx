import { useEffect, useMemo, useState } from "react";
import HabitIcon from "../HabitIcon/HabitIcon.jsx";
import Thread from "../Thread/Thread.jsx";
import {
  getAdminClients,
  getClientThread,
  sendToClient,
} from "../../utils/storage.js";
import {
  countedXp,
  getLevelByCategories,
  XP_PER_WORKOUT,
  XP_PER_WELLNESS,
  XP_PER_HABIT,
  XP_PER_REQUIRED_HABIT,
} from "../../utils/xp.js";
import { windowEndingAt, toDateKey, weekdayInitial } from "../../utils/dates.js";
import { COMPLIANCE_WINDOW_DAYS } from "../../utils/habitCompliance.js";
import { BRAND } from "../../config/brand.js";
import "./Admin.css";

const STRIP_DAYS = 7;
const RATE_DAYS = 30;

function Admin({ currentUser }) {
  const [clients, setClients] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  /* Threads are fetched when a row is opened rather than with the
     roster. Pulling every conversation up front would make the list
     slow to load for the one thread the trainer actually wants. */
  const [threads, setThreads] = useState({});

  const openClient = (client) => {
    const next = openId === client._id ? null : client._id;
    setOpenId(next);
    if (!next || threads[client._id]) return;
    getClientThread(client._id)
      .then((messages) =>
        setThreads((current) => ({ ...current, [client._id]: messages })),
      )
      .catch(() =>
        setThreads((current) => ({ ...current, [client._id]: [] })),
      );
  };

  const reply = (clientId) => (body) =>
    sendToClient(clientId, body).then((saved) =>
      setThreads((current) => ({
        ...current,
        [clientId]: [...(current[clientId] ?? []), saved],
      })),
    );

  useEffect(() => {
    getAdminClients()
      .then((data) => setClients(data.clients ?? []))
      .catch(() => setError("Couldn't load clients."))
      .finally(() => setIsLoading(false));
  }, []);

  const today = toDateKey();
  const strip = useMemo(() => windowEndingAt(today, STRIP_DAYS), [today]);
  const window7 = useMemo(
    () => windowEndingAt(today, COMPLIANCE_WINDOW_DAYS),
    [today],
  );
  const window30 = useMemo(() => windowEndingAt(today, RATE_DAYS), [today]);

  const rows = useMemo(
    () =>
      clients.map((client) => {
        const byHabit = new Map();
        client.recentCheckins.forEach((c) => {
          const id = String(c.habitId);
          if (!byHabit.has(id)) byHabit.set(id, new Set());
          byHabit.get(id).add(c.date);
        });

        const habits = client.habits.map((habit) => {
          const days = byHabit.get(String(habit._id)) ?? new Set();
          const target = habit.timesPerWeek ?? 7;
          const kept = window7.filter((d) => days.has(d)).length;
          const kept30 = window30.filter((d) => days.has(d)).length;
          return {
            ...habit,
            days,
            target,
            kept,
            kept30,
            /* Measured against what the habit actually asks for, not
               against every day. A twice-a-week habit kept twice is at
               100%, not 29%. */
            rate: Math.round(
              (kept30 / Math.max(1, (target * RATE_DAYS) / 7)) * 100,
            ),
            onTrack: kept >= target,
          };
        });

        const required = habits.filter((h) => h.required);
        const behind = required.filter((h) => !h.onTrack);
        /* Weighted the same way the client's own dashboard weights
           it, off all-time per-habit counts rather than the 35 days
           of check-ins sent for the strips. A lump total could not be
           split by required and would read low for anyone who has
           committed to one. */
        const habitPoints = client.habits.reduce(
          (sum, habit) =>
            sum +
            (client.tickCountsByHabit?.[String(habit._id)] ?? 0) *
              (habit.required ? XP_PER_REQUIRED_HABIT : XP_PER_HABIT),
          0,
        );
        /* Scored by quota, exactly as the client's own dashboard
           does it, so a trainer never reads a tier the client cannot
           see on their phone. */
        const pillars = {
          workouts: client.workoutCount * XP_PER_WORKOUT,
          wellness: client.wellnessCount * XP_PER_WELLNESS,
          habits: habitPoints,
        };

        return {
          client,
          habits,
          required,
          behind,
          pillars,
          xp: countedXp(pillars),
          level: getLevelByCategories(pillars),
        };
      }),
    [clients, window7, window30],
  );

  if (isLoading) return <section className="admin"><p className="admin__note">Loading clients…</p></section>;
  if (error) return <section className="admin"><p className="admin__note admin__note_bad">{error}</p></section>;

  return (
    <section className="admin">
      <header className="admin__header">
        <h1 className="admin__title">Clients</h1>
        <p className="admin__sub">
          {rows.length} {rows.length === 1 ? "person" : "people"} ·{" "}
          {rows.filter((r) => r.behind.length > 0).length} behind on a required
          habit
        </p>
      </header>

      <ul className="admin__list">
        {rows.map(({ client, habits, required, behind, xp, level }) => {
          const isOpen = openId === client._id;
          const isYou = client.email === currentUser?.email;

          return (
            <li key={client._id} className="admin-client">
              <button
                type="button"
                className="admin-client__head"
                aria-expanded={isOpen}
                onClick={() => openClient(client)}
              >
                <span className="admin-client__who">
                  <span className="admin-client__name">
                    {client.name}
                    {isYou && <span className="admin-client__you">you</span>}
                  </span>
                  <span className="admin-client__email">{client.email}</span>
                </span>

                <span className="admin-client__stats">
                  <span className="admin-stat">
                    <b>{client.workoutCount}</b> workouts
                  </span>
                  <span className="admin-stat">
                    <b>{client.wellnessCount}</b> wellness
                  </span>
                  <span className="admin-stat">
                    <b>{xp.toLocaleString()}</b> {BRAND.pointsLabel}
                  </span>
                  <span className="admin-stat admin-stat_tier">{level.name}</span>
                </span>

                <span
                  className={`admin-client__flag ${
                    required.length === 0
                      ? "admin-client__flag_none"
                      : behind.length === 0
                        ? "admin-client__flag_ok"
                        : "admin-client__flag_bad"
                  }`}
                >
                  {required.length === 0
                    ? "No required habits"
                    : behind.length === 0
                      ? `${required.length}/${required.length} on track`
                      : `${behind.length} behind`}
                </span>

                {client.unreadFromClient > 0 && (
                  <span className="admin-client__unread">
                    {client.unreadFromClient} new
                  </span>
                )}

                <span className="admin-client__chevron" aria-hidden="true">
                  {isOpen ? "▲" : "▼"}
                </span>
              </button>

              {isOpen && (
                <div className="admin-client__body">
                  {/* How their week felt, which is the thing a column
                      of counts cannot say and the first thing worth
                      reading before replying. */}
                  {client.lastCheckIn && (
                    <div className="admin-client__checkin">
                      <span className="admin-client__checkin-label">
                        Week of {client.lastCheckIn.weekStart}
                      </span>
                      <span className="admin-client__checkin-scales">
                        Energy {client.lastCheckIn.energy}/5 · Hunger{" "}
                        {client.lastCheckIn.hunger}/5 · Sleep{" "}
                        {client.lastCheckIn.sleep}/5
                      </span>
                      {client.lastCheckIn.note && (
                        <span className="admin-client__checkin-note">
                          &ldquo;{client.lastCheckIn.note}&rdquo;
                        </span>
                      )}
                    </div>
                  )}

                  <p className="admin-client__meta">
                    {client.lastActiveOn
                      ? `Last active ${client.lastActiveOn}`
                      : "No activity yet"}
                  </p>

                  {habits.length === 0 ? (
                    <p className="admin__note">No habits set up yet.</p>
                  ) : (
                    <>
                      {/* Four children so the header lands on the same
                          four grid columns as a habit row. The seven
                          letters live inside one cell: as direct
                          children they overflow the grid and wrap into
                          a second line out of step with the dots. */}
                      <div className="admin-habit__strip-header" aria-hidden="true">
                        <span />
                        <span />
                        <span className="admin-habit__days">
                          {strip.map((d) => (
                            <span key={d} className="admin-habit__day">
                              {weekdayInitial(d)}
                            </span>
                          ))}
                        </span>
                        <span />
                      </div>

                      <ul className="admin-habit__list">
                        {habits.map((habit) => (
                          <li key={habit._id} className="admin-habit">
                            <span className="admin-habit__icon">
                              <HabitIcon name={habit.icon} />
                            </span>

                            <span className="admin-habit__text">
                              <span className="admin-habit__name">{habit.name}</span>
                              <span className="admin-habit__cadence">
                                {habit.required
                                  ? `Required · ${habit.target === 7 ? "every day" : `${habit.target}× a week`}`
                                  : "Optional"}
                              </span>
                            </span>

                            <span className="admin-habit__dots">
                              {strip.map((d) => (
                                <span
                                  key={d}
                                  className={`admin-dot ${
                                    habit.days.has(d) ? "admin-dot_on" : ""
                                  }`}
                                />
                              ))}
                            </span>

                            <span
                              className={`admin-habit__score ${
                                habit.required && !habit.onTrack
                                  ? "admin-habit__score_bad"
                                  : ""
                              }`}
                            >
                              {habit.kept}/{habit.target} this week
                              <span className="admin-habit__rate">
                                {Math.min(100, habit.rate)}% over {RATE_DAYS} days
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  <div className="admin-client__thread">
                    <h3 className="admin-client__thread-title">Messages</h3>
                    {threads[client._id] === undefined ? (
                      <p className="admin__note">Loading messages…</p>
                    ) : (
                      <Thread
                        messages={threads[client._id]}
                        mineAreFromAdmin
                        onSend={reply(client._id)}
                        emptyText={`Nothing from ${client.name} yet. You can start it.`}
                      />
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default Admin;
