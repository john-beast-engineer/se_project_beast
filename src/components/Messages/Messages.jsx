import { useCallback, useEffect, useState } from "react";
import Thread from "../Thread/Thread.jsx";
import { getMyThread, sendMessage } from "../../utils/storage.js";
import "./Messages.css";

/* Polled, not live. Thirty seconds while the tab is in front, and
   nothing at all while it is not: a backgrounded tab polling forever
   is how a free instance never gets to sleep and a phone battery
   quietly drains. */
const POLL_MS = 30000;

function Messages({ onRead }) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      getMyThread()
        .then((data) => {
          setMessages(data);
          setError("");
          /* Opening the thread clears the badge, because the server
             marked these read in the same request. */
          onRead?.();
        })
        .catch(() => setError("Couldn't load your messages."))
        .finally(() => setIsLoading(false)),
    [onRead],
  );

  useEffect(() => {
    load();

    let timer = null;
    const start = () => {
      stop();
      timer = window.setInterval(load, POLL_MS);
    };
    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        load();
        start();
      } else {
        stop();
      }
    };

    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load]);

  const handleSend = (body) =>
    sendMessage(body).then((saved) =>
      /* Appended rather than refetched. The round trip already cost a
         second on a cold instance; making them wait for a second one
         to see their own words is worse than a tiny duplication risk,
         and the next poll reconciles it anyway. */
      setMessages((current) => [...current, saved]),
    );

  return (
    <main className="messages">
      <header className="messages__head">
        <h1 className="messages__title">Your trainer</h1>
        <p className="messages__sub">
          Messages are read when he next opens the app, not straight away.
        </p>
      </header>

      {error && <p className="messages__error">{error}</p>}

      {isLoading ? (
        <p className="messages__loading">Loading…</p>
      ) : (
        <Thread
          messages={messages}
          mineAreFromAdmin={false}
          onSend={handleSend}
          emptyText="Nothing here yet. Ask a question, flag an injury, or say how the week went."
        />
      )}
    </main>
  );
}

export default Messages;
