import { useState } from "react";
import { prepare, setCoffee, setGrind } from "../logic/preparation.js";
import { saveAttempt, nextNumber } from "../logic/recipes.js";
import { qty } from "../logic/format.js";
import DrinkImage from "../components/DrinkImage.jsx";
import IngredientPicker from "../components/IngredientPicker.jsx";
export default function RecipeFormPage({
  model,
  recipe,
  attempt,
  mode,
  markDirty,
  finish,
}) {
  const { db } = model;
  const edit = mode === "edit";
  const [draft, setDraft] = useState(() =>
    attempt
      ? structuredClone(attempt)
      : {
          name: "",
          coffee: db.settings.coffee,
          grind: db.settings.grind,
          amount: "",
          unit: "ч. л.",
          waterMode: "ml",
          water: "",
          isCold: false,
          ingredients: [],
        },
  );
  const [errors, setErrors] = useState({});
  const coffees = [
    ...new Set([
      db.settings.coffee,
      ...db.recipes.flatMap((r) => r.attempts.map((a) => a.coffee)),
    ]),
  ].filter(Boolean);
  function patch(values) {
    markDirty();
    setDraft({ ...draft, ...values });
    setErrors({});
  }
  function field(key, label, placeholder = "", numeric = false) {
    return (
      <label className="field">
        <span>{label}</span>
        <input
          className="input"
          name={key}
          list={key === "coffee" ? "coffees" : undefined}
          inputMode={numeric ? "decimal" : undefined}
          placeholder={placeholder}
          value={draft[key] ?? ""}
          aria-invalid={!!errors[key]}
          onChange={(e) => patch({ [key]: e.target.value })}
        />
        <small className="error">{errors[key]}</small>
      </label>
    );
  }
  function settings(key) {
    try {
      const coffee = key === "coffee";
      const updated = coffee
        ? setCoffee(db, draft.coffee)
        : setGrind(db, draft.coffee, draft.grind);
      model.save(
        updated,
        coffee ? "Текущий кофе сохранён" : "Текущий помол сохранён",
      );
    } catch (e) {
      setErrors({ [key]: e.message });
    }
  }
  function submit(e) {
    e.preventDefault();
    const isDraft = e.nativeEvent.submitter?.value === "draft";
    const { fields, errors } = prepare(draft, isDraft);
    if (!recipe && !draft.name.trim()) errors.name = "Укажи название рецепта";
    setErrors(errors);
    if (Object.keys(errors).length) {
      requestAnimationFrame(() =>
        document.querySelector("[aria-invalid=true]")?.focus(),
      );
      return;
    }
    const { diary, rid, aid } = saveAttempt(db, {
      rid: recipe?.id,
      origin: attempt?.id,
      edit,
      name: draft.name,
      fields,
    });
    finish(
      diary,
      rid,
      aid,
      isDraft ? "Черновик сохранён" : "Попытка сохранена",
    );
  }
  const ml = draft.waterMode === "ml";
  return (
    <>
      <h1>{!recipe ? "Новый рецепт" : edit ? "Черновик" : "Новая попытка"}</h1>
      {recipe && (
        <p className="muted textwrap">
          {recipe.name} · № {edit ? attempt.number : nextNumber(recipe)}
        </p>
      )}
      <form className="section" id="editor" noValidate onSubmit={submit}>
        {!recipe && (
          <section className="card form-section">
            <h3>Рецепт</h3>
            {field("name", "Название рецепта", "Например, утренний с молоком")}
          </section>
        )}
        <section className="card form-section">
          <h3>Кофе</h3>
          {field("coffee", "Название кофе", "Название текущей пачки")}
          <datalist id="coffees">
            {coffees.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <p className="hint">Выбери сохранённое название или введи новое.</p>
          <div className="saved-current">
            <p className="hint textwrap">
              Текущий кофе: {db.settings.coffee || "не указан"} · Помол:{" "}
              {qty(db.settings.grind, "с")}
            </p>
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => settings("coffee")}
              >
                Сохранить кофе как текущий
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => patch(db.settings)}
              >
                Применить текущие кофе и помол
              </button>
            </div>
            <p className="hint">
              При смене текущего кофе сохранённое время помола сбрасывается.
            </p>
          </div>
        </section>
        <section className="card form-section">
          <h3>Приготовление</h3>
          <div className="pair">
            {field("amount", "Количество кофе", "", true)}
            <label className="field">
              <span>Единица</span>
              <select
                className="select"
                value={draft.unit}
                onChange={(e) => patch({ unit: e.target.value })}
              >
                <option>ч. л.</option>
                <option>ст. л.</option>
              </select>
            </label>
          </div>
          <label className="field">
            <span>Как указать воду</span>
            <select
              className="select"
              value={draft.waterMode}
              onChange={(e) => patch({ waterMode: e.target.value, water: "" })}
            >
              <option value="ml">В миллилитрах</option>
              <option value="mark">По отметке</option>
            </select>
          </label>
          {field(
            "water",
            ml ? "Вода, мл" : "Отметка воды",
            ml ? "150" : "До отметки",
            ml,
          )}
          {field("grind", "Длительность помола, сек", "", true)}
          <p className="hint">
            Общее время удержания кнопки. Можно оставить пустым.
          </p>
          <div className="saved-current">
            <h3>Текущий помол</h3>
            <p className="hint">
              {db.settings.grind != null &&
              String(draft.grind) === String(db.settings.grind) &&
              draft.coffee === db.settings.coffee
                ? "Из текущего помола"
                : "Можно запомнить время для следующих приготовлений."}
            </p>
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => settings("grind")}
              >
                Использовать для следующих приготовлений
              </button>
            </div>
            <p className="hint">
              Одной порции помола может хватить на несколько чашек. Время в
              истории сохранится.
            </p>
          </div>
        </section>
        <IngredientPicker
          model={model}
          items={draft.ingredients}
          update={(ingredients) => patch({ ingredients })}
          errors={errors}
        />
        <section className="card form-section">
          <label className="check">
            <input
              className="toggle"
              type="checkbox"
              checked={!!draft.isCold}
              onChange={(e) => patch({ isCold: e.target.checked })}
            />
            Холодный напиток
          </label>
          <DrinkImage preview attempt={draft} />
        </section>
        <div className="stack">
          <button className="btn btn-primary wide">Сохранить попытку</button>
          <button value="draft" className="btn">
            Сохранить черновик
          </button>
          <p className="hint">Оценить можно после приготовления</p>
        </div>
      </form>
    </>
  );
}
