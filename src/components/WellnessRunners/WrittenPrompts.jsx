import { useState } from "react";
import "./runners.css";

/* One prompt at a time rather than a wall of boxes. A form with five
   textareas visible at once reads as homework; one question with a
   Next button is something you answer.

   Answers live in component state only. They are not sent anywhere
   and are gone when the modal closes — worth knowing before this gets
   used for anything you'd want to look back at. */
function WrittenPrompts({ config, onComplete }) {
  const { prompts, closing } = config;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isReviewing, setIsReviewing] = useState(false);

  const prompt = prompts[index];
  const value = answers[prompt?.id] ?? "";
  const isLast = index === prompts.length - 1;

  const setValue = (text) =>
    setAnswers((current) => ({ ...current, [prompt.id]: text }));

  const next = () => {
    if (isLast) setIsReviewing(true);
    else setIndex((i) => i + 1);
  };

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
              onClick={onComplete}
            >
              Finish
            </button>
          )}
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
