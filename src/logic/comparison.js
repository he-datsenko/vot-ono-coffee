import { qty, water, ratings } from "./format.js";
export function comparisonRows(a, b) {
  let rows = [
    ["Кофе", a.coffee || "Не указано", b.coffee || "Не указано"],
    ["Длительность помола", qty(a.grind, "с"), qty(b.grind, "с")],
    ["Количество кофе", qty(a.amount, a.unit), qty(b.amount, b.unit)],
    ["Вода", water(a), water(b)],
    [
      "Температура",
      a.isCold ? "Холодный" : "Горячий",
      b.isCold ? "Холодный" : "Горячий",
    ],
  ];
  let ids = [
    ...new Set([...a.ingredients, ...b.ingredients].map((i) => i.ingredientId)),
  ];
  for (let id of ids) {
    let x = a.ingredients.find((i) => i.ingredientId === id),
      y = b.ingredients.find((i) => i.ingredientId === id);
    rows.push([
      (y || x).name,
      x ? qty(x.amount, x.unit) : "Нет",
      y ? qty(y.amount, y.unit) : "Нет",
      !x ? "Добавлено" : !y ? "Убрано" : null,
    ]);
  }
  rows.push(
    [
      "Оценка",
      a.isDraft ? "Черновик" : ratings[a.rating] || "Ещё не оценено",
      b.isDraft ? "Черновик" : ratings[b.rating] || "Ещё не оценено",
    ],
    ["Комментарий", a.comment || "Не указано", b.comment || "Не указано"],
  );
  return rows;
}
