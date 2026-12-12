import { useState } from "react";
import { formatRelativeDay } from "../../utils/dates.js";
import "./runners.css";

/* One prompt at a time rather than a wall of boxes. A form with five
   textareas visible at once reads as homework; one question with a
   Next button is something you answer.

   What you wrote before is available but folded away. Seeing last
   month's chain analysis while writing this one is useful; being
   shown it unasked, before you've written a word, is not. */
function WrittenPrompts({ config, history = [], onSaveEntry, onDeleteEntry, onComplete }) {
  const { prompts, closing } = config;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isReviewing, setIsReviewing] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const prompt = prompts[index];
  const value = answers[prompt?.id] ?? "";
  const isLast = index === prompts.length - 1;
  const hasWritten = Object.values(answers).some((a) => (a || "").trim());

  const setValue = (text) =>
    setAnswers((current) => ({ ...current, [prompt.id]: text }));

  const next = () => {
    if (isLast) setIsReviewing(true);
    else setIndex((i) => i + 1);
  };

  /* Saving must never block finishing. If the request fails the user
     still gets credit for the activity and is told the note didn't
     save — losing the completion too would be punishing them twice
     for a bad connection. */
  const finish = () => {
    if (!hasWritten || !onSaveEntry) {
      onComplete();
      return;
    }

    setIsSaving(true);
    onSaveEntry(
      prompts.map((p) => ({
        promptId: p.id,
        label: p.label,
        text: answers[p.id] ?? "",
      })),
    )
      .then(() => onComplete())
      .catch(() => {
        setIsSaving(false);
        setSaveFailed(true);
      });
  };

  const historyBlock = history.length > 0 && (
    <div className="written__history">
      <button
        className="written__history-toggle"
        type="button"
        aria-expanded={isHistoryOpen}
        onClick={() => setIsHistoryOpen((v) => !v)}
      >
        {history.length === 1
          ? "1 earlier note"
          : `${history.length} earlier notes`}{" "}
        {isHistoryOpen ? "▲" : "▼"}
      </button>

      {isHistoryOpen && (
        <ul className="written__history-list">
          {history.map((entry) => (
            <li key={entry._id} className="written__history-entry">
              <div className="written__history-head">
                <span className="written__history-date">
                  {formatRelativeDay(entry.createdAt)}
                </span>
                {onDeleteEntry && (
                  <button
                    className="written__history-delete"
                    type="button"
                    aria-label="Delete this note"
                    onClick={() => onDeleteEntry(entry._id)}
                  >
                    ×
                  </button>
                )}
              </div>
              {entry.answers
                .filter((a) => a.text.trim())
                .map((a) => (
                  <p key={a.promptId} className="written__history-answer">
                    <span className="written__history-label">{a.label}</span>
                    {a.text}
                  </p>
                ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  if (isReviewing) {
    return (
      <div className="runner">
        <ol className="written__review">
          {prompts.map((p) => (
            <li key={p.id} className="written__review-item">
              <span className="written__review-label">{p.label}</span>
              <p className="written__review-answer">
                {answers[p.id]?.trim() || <em>Left blank</em>}
              </p>
            </li>
          ))}
        </ol>

        {closing && <p className="runner__closing">{closing}</p>}

        {saveFailed && (
          <p className="written__save-warning">
            Couldn&apos;t save this note — you may be offline. Finishing still
            counts; copy anything you want to keep first.
          </p>
        )}

        <div className="runner__actions">
          <button
            className="runner__btn"
            type="button"
            onClick={() => setIsReviewing(false)}
          >
            Back
          </button>
          {onComplete && (
            <button
              className="runner__btn runner__btn_primary"
              type="button"
              disabled={isSaving}
              onClick={saveFailed ? onComplete : finish}
            >
              {isSaving
                ? "Saving…"
                : saveFailed
                  ? "Finish anyway"
                  : hasWritten
                    ? "Save & finish"
                    : "Finish"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="runner">
      {historyBlock}

      <div className="runner__progress" aria-hidden="true">
        {prompts.map((p, i) => (
          <span
            key={p.id}
            className={`runner__pip ${i <= index ? "runner__pip_on" : ""}`}
          />
        ))}
      </div>

      <label className="written__label" htmlFor={`prompt-${prompt.id}`}>
        {prompt.label}
      </label>
      <textarea
        id={`prompt-${prompt.id}`}
        className="written__input"
        rows={4}
        value={value}
        placeholder={prompt.placeholder}
        onChange={(e) => setValue(e.target.value)}
      />

      <div className="runner__actions">
        {index > 0 && (
          <button
            className="runner__btn"
            type="button"
            onClick={() => setIndex((i) => i - 1)}
          >
            Back
          </button>
        )}
        <button
          className="runner__btn runner__btn_primary"
          type="button"
          onClick={next}
        >
          {isLast ? "Review" : "Next"}
        </button>
      </div>
    </div>
  );
}

export default WrittenPrompts;
