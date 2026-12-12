import { ratings, qty } from "../logic/format.js";
import { chosen } from "../logic/recipes.js";
import DrinkImage from "./DrinkImage.jsx";
export function Status({ attempt: a }) {
  return (
    <span className={"badge " + (a.rating || "")}>
      {a.isDraft ? "Черновик" : ratings[a.rating] || "Ещё не оценено"}
    </span>
  );
}
export default function RecipeCard({ recipe: r, open }) {
  const a = chosen(r);
  return (
    <button className="card recipe-card" onClick={() => open(r, a)}>
      <div className="recipe-top">
        <DrinkImage attempt={a} />
        <div>
          <div className="eyebrow">
            {r.bestAttemptId ? "Лучший вариант" : "Последняя попытка"}
          </div>
          <h2>{r.name}</h2>
          <Status attempt={a} />
          {r.bestAttemptId && <span className="badge good">★ Вот оно!</span>}
        </div>
      </div>
      <p className="muted textwrap">
        {a.coffee || "Кофе не указан"} · {qty(a.amount, a.unit)}
      </p>
      <p className="hint">
        Помол: {qty(a.grind, "с")} · Попытка № {a.number}
      </p>
    </button>
  );
}
