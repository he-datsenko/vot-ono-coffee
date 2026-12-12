export const date = (a) =>
  new Date(a.createdAt).toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export const num = (v) =>
  v === null || v === undefined || v === ""
    ? "Не указано"
    : String(v).replace(".", ",");
export const qty = (v, u) =>
  v === null || v === undefined || v === "" ? "Не указано" : `${num(v)} ${u}`;
export const water = (a) =>
  a.waterMode === "mark" ? a.water || "Не указано" : qty(a.water, "мл");
export const ratings = {
  good: "Вкусно",
  review: "Доработать",
  bad: "Не повторять",
};
