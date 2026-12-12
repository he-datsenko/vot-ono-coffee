export const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);
export const defaults = () => ({
  version: 1,
  recipes: [],
  settings: { coffee: "", grind: null },
  ingredients: [
    { id: "milk", name: "Молоко", isMilk: true },
    { id: "oat", name: "Овсяное молоко", isMilk: true },
    { id: "cream", name: "Сливки", isMilk: true },
    { id: "syrup", name: "Сироп", isMilk: false },
    { id: "sugar", name: "Сахар", isMilk: false },
  ],
});
export function validDiary(value) {
  const str = (x) => typeof x === "string";
  const id = (x) => str(x) && x.length > 0 && !/[<>"'&\s]/.test(x);
  const number = (x) => x == null || (Number.isFinite(x) && x > 0);
  const unique = (items, key) =>
    new Set(items.map((item) => item[key])).size === items.length;
  const list = (items, check) =>
    Array.isArray(items) && items.every((x) => x && check(x));
  const ingredient = (x) => str(x.name) && typeof x.isMilk === "boolean";
  const validRecipe = (r) =>
    id(r.id) &&
    str(r.name) &&
    list(
      r.attempts,
      (a) =>
        id(a.id) &&
        a.recipeId === r.id &&
        Number.isSafeInteger(a.number) &&
        a.number > 0 &&
        str(a.createdAt) &&
        Number.isFinite(Date.parse(a.createdAt)) &&
        str(a.coffee) &&
        number(a.grind) &&
        number(a.amount) &&
        ["ч. л.", "ст. л."].includes(a.unit) &&
        ["mark", "ml"].includes(a.waterMode) &&
        (a.waterMode === "ml"
          ? number(a.water)
          : a.water == null || str(a.water)) &&
        [null, "good", "review", "bad"].includes(a.rating) &&
        str(a.comment) &&
        list(
          a.ingredients,
          (i) =>
            ingredient(i) &&
            id(i.ingredientId) &&
            number(i.amount) &&
            str(i.unit),
        ),
    ) &&
    r.attempts.length > 0 &&
    unique(r.attempts, "number") &&
    unique(r.attempts, "id") &&
    (r.bestAttemptId == null ||
      r.attempts.some((a) => a.id === r.bestAttemptId && a.rating === "good"));
  return (
    value &&
    value.version === 1 &&
    value.settings &&
    str(value.settings.coffee) &&
    number(value.settings.grind) &&
    list(value.ingredients, (i) => id(i.id) && ingredient(i)) &&
    unique(value.ingredients, "id") &&
    list(value.recipes, validRecipe) &&
    value.recipes.every((r) =>
      r.attempts.every(
        (a, index) =>
          (a.parentAttemptId == null ||
            r.attempts
              .slice(0, index)
              .some((parent) => parent.id === a.parentAttemptId)) &&
          a.ingredients.every((i) =>
            value.ingredients.some((def) => def.id === i.ingredientId),
          ),
      ),
    ) &&
    unique(value.recipes, "id")
  );
}
export const emptyApp = () => ({
  version: 2,
  users: [],
  session: { currentUserId: null },
  dataByUser: {},
  legacyMigration: { status: "not-found", ownerUserId: null },
});
export const validEmail = (value) =>
  typeof value === "string" && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(value);
export function decode(raw) {
  if (raw === null) return emptyApp();
  const value = JSON.parse(raw);
  const validUser = (u) =>
    u &&
    typeof u.id === "string" &&
    /^[\w-]+$/.test(u.id) &&
    !Object.hasOwn(Object.prototype, u.id) &&
    validEmail(u.email) &&
    u.email === u.email.trim().toLowerCase() &&
    Number.isFinite(Date.parse(u.createdAt));
  if (
    value?.version !== 2 ||
    !Array.isArray(value.users) ||
    !value.session ||
    typeof value.dataByUser !== "object" ||
    !value.dataByUser ||
    Array.isArray(value.dataByUser) ||
    !value.users.every(
      (u) =>
        validUser(u) &&
        Object.hasOwn(value.dataByUser, u.id) &&
        validDiary(value.dataByUser[u.id]),
    ) ||
    Object.keys(value.dataByUser).length !== value.users.length ||
    ["id", "email"].some(
      (k) => new Set(value.users.map((u) => u[k])).size !== value.users.length,
    ) ||
    !["done", "pending", "not-found"].includes(value.legacyMigration?.status)
  )
    throw Error("format");
  const m = value.legacyMigration;
  if (
    m.status === "done"
      ? !value.users.some((u) => u.id === m.ownerUserId)
      : m.ownerUserId !== null
  )
    throw Error("format");
  if (!value.users.some((u) => u.id === value.session.currentUserId))
    value.session.currentUserId = null;
  return value;
}
