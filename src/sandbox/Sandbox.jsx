import { useState } from "react";
import "./Sandbox.css";

/* A bench for trying one idea on its own.
 *
 * Every file in ./experiments shows up here automatically — drop one
 * in and it appears in the list, no registration anywhere. Each gets
 * the real design tokens and the real components, so what you see is
 * what it would look like in the app, but nothing here is wired to
 * the dashboard, the nav, the API or the tier maths. An experiment
 * cannot break the app, and the app cannot drag an experiment into
 * production before you mean it.
 *
 * This route is only mounted in dev (see App.jsx), so none of it is
 * in the deployed bundle. Vite drops the whole folder at build time.
 *
 * To add one: create src/sandbox/experiments/Whatever.jsx, default
 * export a component, and export a `title` string.
 */

const modules = import.meta.glob("./experiments/*.jsx", { eager: true });

const experiments = Object.entries(modules)
  .map(([path, mod]) => ({
    key: path,
    title: mod.title || path.split("/").pop().replace(/\.jsx$/, ""),
    note: mod.note || "",
    Component: mod.default,
  }))
  .filter((e) => typeof e.Component === "function")
  .sort((a, b) => a.title.localeCompare(b.title));

function Sandbox() {
  const [activeKey, setActiveKey] = useState(experiments[0]?.key ?? null);
  const active = experiments.find((e) => e.key === activeKey);

  return (
    <main className="sandbox">
      <header className="sandbox__head">
        <h1 className="sandbox__title">Sandbox</h1>
        <p className="sandbox__lede">
          Dev only. Nothing here ships, and nothing here talks to the
          server.
        </p>
      </header>

      {experiments.length === 0 ? (
        <p className="sandbox__empty">
          No experiments yet. Add a file to src/sandbox/experiments/ that
          default-exports a component, and it will appear here.
        </p>
      ) : (
        <>
          <nav className="sandbox__tabs">
            {experiments.map((e) => (
              <button
                key={e.key}
                type="button"
                className={`sandbox__tab ${
                  e.key === activeKey ? "sandbox__tab_active" : ""
                }`}
                aria-pressed={e.key === activeKey}
                onClick={() => setActiveKey(e.key)}
              >
                {e.title}
              </button>
            ))}
          </nav>

          {active?.note && <p className="sandbox__note">{active.note}</p>}

          <section className="sandbox__stage">
            {active ? <active.Component /> : null}
          </section>
        </>
      )}
    </main>
  );
}

export default Sandbox;
