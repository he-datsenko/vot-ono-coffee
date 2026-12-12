import { useState, useRef } from "react";
import { customIngredient } from "../logic/preparation.js";
export default function IngredientPicker({ model, items, update, errors }) {
  const { db } = model;
  const [choice, select] = useState(db.ingredients[0]?.id || "custom");
  const [error, setError] = useState("");
  const picker = useRef(null);
  function add() {
    let ingredient = db.ingredients.find((i) => i.id === choice);
    if (choice === "custom") {
      const form = picker.current.closest("form");
      try {
        ingredient = customIngredient(
          db,
          form.elements.customName.value,
          form.elements.milk.checked,
        );
      } catch (e) {
        setError(e.message);
        return;
      }
      if (
        !model.save(
          { ...db, ingredients: [...db.ingredients, ingredient] },
          "Ингредиент добавлен",
        )
      )
        return;
    }
    if (items.some((i) => i.ingredientId === ingredient.id)) {
      setError("Уже добавлено — измени количество в строке выше.");
      return;
    }
    const { id, name, isMilk } = ingredient;
    update([
      ...items,
      { ingredientId: id, name, isMilk, amount: "", unit: "мл" },
    ]);
    select(db.ingredients[0]?.id || id);
    setError("");
    picker.current.open = false;
    requestAnimationFrame(() => document.getElementById("qty-" + id)?.focus());
  }
  function change(item, patch) {
    update(items.map((i) => (i === item ? { ...i, ...patch } : i)));
  }
  return (
    <section className="card form-section">
      <h3>Добавки</h3>
      <div className="additions">
        {items.length === 0 && <p className="hint">Пока без добавок</p>}
        {items.map((i) => (
          <div key={i.ingredientId} className="ingredient">
            <h3>
              {i.name} {i.isMilk && <small>· молочная добавка</small>}
            </h3>
            <div className="ingredient-controls">
              <label className="field">
                <span>Количество</span>
                <input
                  id={"qty-" + i.ingredientId}
                  className="input"
                  inputMode="decimal"
                  value={i.amount ?? ""}
                  aria-invalid={!!errors[i.ingredientId]}
                  onChange={(e) => change(i, { amount: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Единица</span>
                <select
                  className="select"
                  value={i.unit}
                  onChange={(e) => change(i, { unit: e.target.value })}
                >
                  {["мл", "ч. л.", "ст. л.", "г", "шт."].map((unit) => (
                    <option key={unit}>{unit}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn"
                aria-label={"Удалить " + i.name}
                onClick={() => update(items.filter((x) => x !== i))}
              >
                ×
              </button>
            </div>
            <small className="error">{errors[i.ingredientId]}</small>
          </div>
        ))}
      </div>
      <details ref={picker} className="section">
        <summary className="btn wide">+ Добавить ингредиент</summary>
        <label className="field">
          <span>Ингредиент</span>
          <select
            className="select"
            value={choice}
            onChange={(e) => {
              select(e.target.value);
              setError("");
            }}
          >
            {db.ingredients.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
            <option value="custom">Свой ингредиент</option>
          </select>
        </label>
        {choice === "custom" && (
          <>
            <label className="field">
              <span>Название ингредиента</span>
              <input name="customName" className="input" />
            </label>
            <label className="check">
              <input name="milk" type="checkbox" className="checkbox" />
              Молочная добавка (включая растительное молоко)
            </label>
          </>
        )}
        <small role="alert" className="error">
          {error}
        </small>
        <div className="actions">
          <button type="button" className="btn" onClick={add}>
            Добавить
          </button>
        </div>
      </details>
    </section>
  );
}
