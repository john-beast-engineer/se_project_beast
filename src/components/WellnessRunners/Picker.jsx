import { useState } from "react";
import "./runners.css";

/* Choose one, then commit to something concrete. The follow-up is the
   part that does the work — picking a value or a line costs nothing
   until it's attached to an action with a time on it. */
function Picker({ config, onComplete }) {
  const { prompt, options, followUp, closing } = config;
  const [chosen, setChosen] = useState(null);
  const [answer, setAnswer] = useState("");

  const selected = options.find((o) => o.id === chosen);

  return (
    <div className="runner">
      <p className="picker__prompt">{prompt}</p>

      <ul className="picker__list">
        {options.map((option) => (
          <li key={option.id}>
            <button
              type="button"
              className={`picker__option ${
                chosen === option.id ? "picker__option_on" : ""
              }`}
              aria-pressed={chosen === option.id}
              onClick={() => setChosen(option.id)}
            >
              <span className="picker__label">{option.label}</span>
              {option.detail && (
                <span className="picker__detail">{option.detail}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {selected && followUp && (
        <div className="picker__followup">
          <label className="written__label" htmlFor={`follow-${followUp.id}`}>
            {followUp.label}
          </label>
          <textarea
            id={`follow-${followUp.id}`}
            className="written__input"
            rows={2}
            value={answer}
            placeholder={followUp.placeholder}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </div>
      )}

      {selected && closing && <p className="runner__closing">{closing}</p>}

      {selected && onComplete && (
        <div className="runner__actions">
          <button
            className="runner__btn runner__btn_primary"
            type="button"
            onClick={onComplete}
          >
            Finish
          </button>
        </div>
      )}
    </div>
  );
}

export default Picker;
