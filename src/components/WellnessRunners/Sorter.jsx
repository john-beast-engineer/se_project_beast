import { useState } from "react";
import "./runners.css";

/* Two passes: dump everything out, then sort it. Separating capture
   from sorting matters — deciding what you control while you're still
   trying to remember what's on you is what makes the exercise feel
   impossible in your head, which is the whole reason to do it on a
   screen instead. */
function Sorter({ config, onComplete }) {
  const { capturePrompt, buckets, closing } = config;
  const [raw, setRaw] = useState("");
  const [items, setItems] = useState(null);

  const startSorting = () => {
    const parsed = raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text, i) => ({ id: `${i}-${text.slice(0, 12)}`, text, bucket: null }));
    if (parsed.length) setItems(parsed);
  };

  const assign = (id, bucket) =>
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, bucket: item.bucket === bucket ? null : bucket }
          : item,
      ),
    );

  if (!items) {
    return (
      <div className="runner">
        <label className="written__label" htmlFor="sorter-capture">
          {capturePrompt}
        </label>
        <textarea
          id="sorter-capture"
          className="written__input"
          rows={6}
          value={raw}
          placeholder={"The bills\nDad's health\nThe thing at work\n..."}
          onChange={(e) => setRaw(e.target.value)}
        />
        <div className="runner__actions">
          <button
            className="runner__btn runner__btn_primary"
            type="button"
            disabled={!raw.trim()}
            onClick={startSorting}
          >
            Sort these
          </button>
        </div>
      </div>
    );
  }

  const sorted = items.filter((i) => i.bucket);
  const mine = items.filter((i) => i.bucket === buckets[0].id);
  const allSorted = sorted.length === items.length;

  return (
    <div className="runner">
      <ul className="sorter__list">
        {items.map((item) => (
          <li key={item.id} className="sorter__item">
            <span className="sorter__text">{item.text}</span>
            <span className="sorter__buttons">
              {buckets.map((bucket) => (
                <button
                  key={bucket.id}
                  type="button"
                  className={`sorter__btn ${
                    item.bucket === bucket.id ? "sorter__btn_on" : ""
                  }`}
                  aria-pressed={item.bucket === bucket.id}
                  onClick={() => assign(item.id, bucket.id)}
                >
                  {bucket.label}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>

      <p className="runner__meta">
        {sorted.length} of {items.length} sorted
      </p>

      {allSorted && (
        <>
          {mine.length > 0 ? (
            <div className="sorter__result">
              <p className="runner__closing">{closing}</p>
              <ul className="sorter__result-list">
                {mine.map((item) => (
                  <li key={item.id}>{item.text}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="runner__closing">
              None of it is yours to move. That&apos;s worth knowing too —
              put it down.
            </p>
          )}

          {onComplete && (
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
        </>
      )}
    </div>
  );
}

export default Sorter;
