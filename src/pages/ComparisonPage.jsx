import { useState } from "react";
import { comparisonRows } from "../logic/comparison.js";
import { ratings } from "../logic/format.js";
export default function ComparisonPage({ recipe, attempt: b }) {
  const index = recipe.attempts.indexOf(b);
  const [other, select] = useState(
    recipe.attempts[index > 0 ? index - 1 : 1].id,
  );
  const a = recipe.attempts.find((x) => x.id === other);
  return (
    <>
      <h1>Сравнение попыток</h1>
      <p className="muted textwrap">{recipe.name}</p>
      <section className="card spaced">
        <label className="field">
          <span>С чем сравнить</span>
          <select
            className="select"
            value={other}
            onChange={(e) => select(e.target.value)}
          >
            {recipe.attempts
              .filter((x) => x.id !== b.id)
              .map((x) => (
                <option key={x.id} value={x.id}>
                  Попытка № {x.number} ·{" "}
                  {ratings[x.rating] ||
                    (x.isDraft ? "Черновик" : "Ещё не оценено")}
                </option>
              ))}
          </select>
        </label>
        <p className="hint">
          Изменения: № {a.number} → № {b.number}
        </p>
      </section>
      <div className="stack">
        {comparisonRows(a, b).map(([name, x, y, note], i) => (
          <div className={"compare-row " + (x !== y ? "changed" : "")} key={i}>
            <strong>{name}</strong>{" "}
            {x !== y && <span className="badge">{note || "Изменено"}</span>}
            <div className="compare-values">
              <div>
                <small>№ {a.number}</small>
                {x}
              </div>
              <div>
                <small>№ {b.number}</small>
                {y}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
