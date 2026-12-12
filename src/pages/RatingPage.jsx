import { useState } from "react";
import { ratings } from "../logic/format.js";
import { rate } from "../logic/recipes.js";
import DrinkImage from "../components/DrinkImage.jsx";
export default function RatingPage({
  model,
  attempt: a,
  recipe: r,
  markDirty,
  finish,
}) {
  const [rating, setRating] = useState(a.rating);
  const [best, setBest] = useState(r.bestAttemptId === a.id);
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!rating) {
      setError("Выбери оценку");
      return;
    }
    finish(
      rate(model.db, r.id, a.id, rating, e.target.elements.comment.value, best),
      r.id,
      a.id,
      "Оценка сохранена",
    );
  }
  return (
    <>
      <h1>Как получилось?</h1>
      <p className="muted textwrap">
        {r.name} · № {a.number}
      </p>
      <DrinkImage preview attempt={a} />
      <form id="editor" className="card" onSubmit={submit} onChange={markDirty}>
        <fieldset>
          <legend className="hint">Оценка после дегустации</legend>
          {Object.entries(ratings).map(([value, label]) => (
            <label key={value} className="check rating-option">
              <input
                className="radio"
                type="radio"
                name="rating"
                value={value}
                checked={value === rating}
                onChange={() => {
                  setRating(value);
                  setError("");
                  if (value !== "good") setBest(false);
                }}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <p role="alert" className="error">
          {error}
        </p>
        <label className="field">
          <span>Комментарий</span>
          <textarea
            name="comment"
            className="textarea"
            defaultValue={a.comment}
            placeholder="Что понравилось? Что хочется изменить?"
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            className="checkbox"
            checked={best}
            disabled={rating !== "good"}
            onChange={(e) => setBest(e.target.checked)}
          />
          Сделать лучшей попыткой
        </label>
        <p className="hint">Доступно для оценки «Вкусно».</p>
        <button className="btn btn-primary wide section">
          Сохранить оценку
        </button>
      </form>
    </>
  );
}
