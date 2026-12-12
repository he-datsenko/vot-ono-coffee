import { date } from "../logic/format.js";
import { Status } from "./RecipeCard.jsx";
export default function AttemptHistory({ recipe, open }) {
  return (
    <details className="history card">
      <summary>История попыток · {recipe.attempts.length}</summary>
      {[...recipe.attempts].reverse().map((a) => (
        <button
          key={a.id}
          className="history-row"
          onClick={() => open(recipe, a)}
        >
          <strong>Попытка № {a.number}</strong>{" "}
          {recipe.bestAttemptId === a.id && (
            <span className="badge good">★ Лучшая</span>
          )}
          <small>{date(a)}</small>
          <Status attempt={a} />
          {a.comment && <p className="textwrap">{a.comment}</p>}
        </button>
      ))}
    </details>
  );
}
