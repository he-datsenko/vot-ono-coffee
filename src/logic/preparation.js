import { uid } from "../services/schema.js";
export function positive(value) {
  if (value == null || String(value).trim() === "") return null;
  const text = String(value).trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(text) &&
    Number.isFinite(Number(text)) &&
    Number(text) > 0
    ? Number(text)
    : NaN;
}
export function prepare(input, isDraft) {
  const errors = {};
  function amount(value, key, optional = isDraft) {
    const n = positive(value);
    if (Number.isNaN(n) || (!optional && n === null))
      errors[key] = "Количество должно быть больше нуля";
    return n;
  }
  const coffee = input.coffee.trim();
  if (!isDraft && !coffee) errors.coffee = "Укажи название кофе";
  const water =
    input.waterMode === "ml"
      ? amount(input.water, "water")
      : String(input.water ?? "").trim() || null;
  if (!isDraft && input.waterMode === "mark" && !water)
    errors.water = "Укажи отметку воды";
  const fields = {
    coffee,
    amount: amount(input.amount, "amount"),
    unit: input.unit,
    grind: amount(input.grind, "grind", true),
    waterMode: input.waterMode,
    water,
    isCold: input.isCold,
    isDraft,
    ingredients: input.ingredients.map((i) => ({
      ...i,
      amount: amount(i.amount, i.ingredientId),
    })),
  };
  return { fields, errors };
}
export function setCoffee(db, value) {
  const coffee = value.trim();
  if (!coffee) throw Error("Укажи название кофе");
  return coffee === db.settings.coffee
    ? db
    : { ...db, settings: { coffee, grind: null } };
}
export function setGrind(db, coffee, value) {
  if (!db.settings.coffee || coffee.trim() !== db.settings.coffee)
    throw Error("Сначала сохрани этот кофе как текущий");
  const grind = positive(value);
  if (Number.isNaN(grind))
    throw Error("Укажи положительное время или оставь поле пустым");
  return { ...db, settings: { ...db.settings, grind } };
}
export function customIngredient(db, name, isMilk) {
  if (!name.trim()) throw Error("Укажи название ингредиента");
  if (
    db.ingredients.some(
      (i) => i.name.toLowerCase() === name.trim().toLowerCase(),
    )
  )
    throw Error("Такой ингредиент уже есть. Выбери его из списка.");
  return { id: uid(), name: name.trim(), isMilk };
}
