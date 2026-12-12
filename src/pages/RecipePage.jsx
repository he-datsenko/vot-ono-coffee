import { useState } from "react";
import { date, water, qty } from "../logic/format.js";
import { rate, remove } from "../logic/recipes.js";
import DrinkImage from "../components/DrinkImage.jsx";
import { Status } from "../components/RecipeCard.jsx";
import AttemptHistory from "../components/AttemptHistory.jsx";
import DeleteDialog from "../components/DeleteDialog.jsx";
export default function RecipePage({ recipe: r, attempt: a, model, open, go }) {
  const [deleting, setDeleting] = useState(false);
  const best = r.bestAttemptId === a.id;
  const rows = [
    ["Кофе", a.coffee || "Не указано"],
    ["Количество кофе", qty(a.amount, a.unit)],
    ["Вода", water(a)],
    ["Длительность помола", qty(a.grind, "с")],
    ...a.ingredients.map((i) => [i.name, qty(i.amount, i.unit)]),
    ["Температура", a.isCold ? "Холодный" : "Горячий"],
  ];
  function confirm(scope) {
    const diary = remove(model.db, r.id, scope);
    setDeleting(false);
    if (!model.save(diary, "Удалено", "delete")) return;
    const remaining = diary.recipes.find((x) => x.id === r.id);
    if (remaining) open(remaining);
    else go("home");
  }
  return (
    <>
      <h1>{r.name}</h1>
      <DrinkImage preview attempt={a} />
      <section className={"card " + (best ? "best-card" : "")}>
        <div className="eyebrow">
          {best
            ? "★ Вот оно! · Лучший вариант"
            : a.id === r.attempts.at(-1).id
              ? "Последняя попытка"
              : "Из истории"}
        </div>
        <h2>Попытка № {a.number}</h2>
        <p className="hint">{date(a)}</p>
        <Status attempt={a} />
        <dl className="facts">
          {rows.map(([key, value], i) => (
            <div className="fact" key={i}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {a.comment && <p className="comment">{a.comment}</p>}
        <div className="stack section">
          <button className="btn btn-primary" onClick={() => go("repeat")}>
            Повторить с изменениями
          </button>
          <button
            className="btn"
            onClick={() => go(a.isDraft ? "edit" : "rating")}
          >
            {a.isDraft
              ? "Продолжить черновик"
              : a.rating
                ? "Изменить оценку"
                : "Оценить"}
          </button>
          <button
            className="btn"
            disabled={r.attempts.length < 2}
            onClick={() => go("compare")}
          >
            Сравнить
          </button>
          {r.attempts.length < 2 && <p className="hint">Нужны две попытки</p>}
          {a.rating === "good" && (
            <button
              className="btn"
              onClick={() =>
                model.save(
                  rate(model.db, r.id, a.id, a.rating, a.comment, !best),
                  best ? "Попытка откреплена" : "Лучшая попытка выбрана",
                )
              }
            >
              {best ? "Открепить" : "Сделать лучшей"}
            </button>
          )}
        </div>
      </section>
      <AttemptHistory recipe={r} open={open} />
      <div className="danger-zone">
        <button className="btn" onClick={() => setDeleting(true)}>
          Удалить
        </button>
      </div>
      {deleting && (
        <DeleteDialog
          recipe={r}
          cancel={() => setDeleting(false)}
          confirm={confirm}
          temporary={model.temporary}
        />
      )}
    </>
  );
}
