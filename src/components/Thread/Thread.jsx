import { useEffect, useRef, useState } from "react";
import { formatRelativeDay } from "../../utils/dates.js";
import "./Thread.css";

/* One conversation, used by both sides. The only difference between
   the trainer's view and the client's is which lines count as mine,
   so that is the one prop rather than two components.

   No typing indicators, no presence, no delivered ticks. This is
   correspondence: you write, they read it when they next open the
   app. Pretending otherwise on an instance that sleeps after fifteen
   minutes would be a promise the hosting cannot keep. */
function Thread({ messages, mineAreFromAdmin, onSend, emptyText, disabled }) {
  /* Guarded because a thread is the one screen where a malformed
     response should not take the page down. Anything that is not a
     list reads as an empty conversation, which is wrong but legible,
     rather than a white screen. */
  const list = Array.isArray(messages) ? messages : [];
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  /* Jump to the newest line whenever the thread grows. Opening a
     conversation at the top and asking somebody to scroll to find
     what is new is the sort of thing that reads as broken. */
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [list.length]);

  const submit = (e) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || isSending) return;

    setIsSending(true);
    setError("");
    onSend(body)
      .then(() => setDraft(""))
      .catch(() =>
        /* The draft is deliberately kept. Clearing the box on a failed
           send loses what they wrote, which is worse than the failure. */
        setError("Couldn't send. Your message is still here, try again."),
      )
      .finally(() => setIsSending(false));
  };

  return (
    <div className="thread">
      <div className="thread__scroll">
        {list.length === 0 ? (
          <p className="thread__empty">{emptyText}</p>
        ) : (
          <ul className="thread__list">
            {list.map((m) => {
              const mine = m.fromAdmin === mineAreFromAdmin;
              return (
                <li
                  key={m._id}
                  className={`thread__item ${mine ? "thread__item_mine" : ""}`}
                >
                  <div className="thread__bubble">{m.body}</div>
                  <span className="thread__when">
                    {formatRelativeDay(m.createdAt)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <div ref={endRef} />
      </div>

      {error && <p className="thread__error">{error}</p>}

      <form className="thread__compose" onSubmit={submit}>
        <textarea
          className="thread__input"
          rows={2}
          value={draft}
          maxLength={4000}
          disabled={disabled || isSending}
          placeholder="Write a message"
          onChange={(e) => setDraft(e.target.value)}
          /* Enter sends, Shift+Enter breaks the line. On a phone the
             keyboard's return key inserts a newline as usual, because
             this only fires where there is a real Enter to press. */
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) submit(e);
          }}
        />
        <button
          className="thread__send"
          type="submit"
          disabled={disabled || isSending || !draft.trim()}
        >
          {isSending ? "Sending…" : "Send"}
        </button>
      </form>
    </div>
  );
}

export default Thread;
