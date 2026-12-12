import { useState } from "react";
import { formatRelativeDay } from "../../utils/dates.js";
import "./runners.css";

/* Two ways through a written tool, and the paper one is the default
   recommendation rather than the fallback.

   Handwriting is the better instrument for this work — it's slower
   than typing, which is the point: cognitive restructuring depends on
   staying with a sentence long enough to disagree with it. A physical
   journal also outlives the app, survives a cleared browser, and is
   readable six months from now when the useful move is to look back at
   what you believed in a bad week.

   So "Use my journal" shows the prompts one at a time with nowhere to
   type, and the app keeps nothing. "Type it here" is for the times you
   don't have a notebook on you; it saves to the device only and says
   so plainly. Both earn the same credit — the tool is the thinking,
   not the transcript. */
function WrittenPrompts({
  config,
  history = [],
  onSaveEntry,
  onDeleteEntry,
  onComplete,
  onEngaged,
}) {
  const { prompts, closing } = config;
  const [mode, setMode] = useState(null);

  /* The modal hides its "Mark Complete" escape hatch until a path is
     picked. Before that there is nothing to have completed, and
     offering credit on the choice screen makes skipping the obvious
     move. */
  const choosePath = (picked) => {
    setMode(picked);
    onEngaged?.();
  };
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

  const back = () => setIndex((i) => i - 1);

  /* Saving must never block finishing. If the write fails the user
     still gets credit and is told the note didn't save — losing the
     completion too would punish them twice for a full device. */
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

  /* ---------- choosing a path ---------- */

  if (mode === null) {
    return (
      <div className="runner">
        <p className="written__choice-prompt">
          {prompts.length} questions. How do you want to work through them?
        </p>

        <div className="written__choices">
          <button
            className="written__choice written__choice_primary"
            type="button"
            onClick={() => choosePath("journal")}
          >
            <span className="written__choice-title">
              In my journal
              <span className="written__choice-tag">recommended</span>
            </span>
            <span className="written__choice-note">
              Grab a pen and paper. I&apos;ll show you one question at a
              time and you write the answers by hand. Nothing is typed or
              stored here.
            </span>
          </button>

          <button
            className="written__choice"
            type="button"
            onClick={() => choosePath("type")}
          >
            <span className="written__choice-title">Type it here</span>
            <span className="written__choice-note">
              For when you don&apos;t have a notebook on you. Saved to this
              device only. Clearing your browser data erases it.
            </span>
          </button>
        </div>

        <p className="runner__meta">Either way it counts the same.</p>
      </div>
    );
  }

  /* ---------- journal path: prompts only, nothing to type ---------- */

  if (mode === "journal") {
    if (isReviewing) {
      return (
        <div className="runner">
          <p className="written__journal-done">
            That&apos;s all {prompts.length}. Finish the last answer in your
            journal before you close this.
          </p>

          {closing && <p className="runner__closing">{closing}</p>}

          <div className="runner__actions">
            <button
              className="runner__btn"
              type="button"
              onClick={() => setIsReviewing(false)}
            >
              Back
            </button>
            <button
              className="runner__btn runner__btn_primary"
              type="button"
              onClick={onComplete}
            >
              Done
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="runner">
        <div className="runner__progress" aria-hidden="true">
          {prompts.map((p, i) => (
            <span
              key={p.id}
              className={`runner__pip ${i <= index ? "runner__pip_on" : ""}`}
            />
          ))}
        </div>

        <p className="written__journal-label">{prompt.label}</p>
        {prompt.placeholder && (
          <p className="written__journal-hint">
            For example: {prompt.placeholder}
          </p>
        )}

        <div className="runner__actions">
          {index > 0 && (
            <button className="runner__btn" type="button" onClick={back}>
              Back
            </button>
          )}
          <button
            className="runner__btn runner__btn_primary"
            type="button"
            onClick={next}
          >
            {isLast ? "Done writing" : "Next"}
          </button>
        </div>

        <p className="runner__meta">
          Question {index + 1} of {prompts.length}
        </p>
      </div>
    );
  }

  /* ---------- typed path ---------- */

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
            This device wouldn&apos;t store the note. It may be out of space,
            or in private browsing. Finishing still counts, so copy anything
            you want to keep first.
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
          <button className="runner__btn" type="button" onClick={back}>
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

      <p className="written__device-note">Stays on this device.</p>
    </div>
  );
}

export default WrittenPrompts;
