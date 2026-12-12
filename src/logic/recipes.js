import { uid } from "../services/schema.js";
export const chosen = (r) =>
  r.attempts.find((a) => a.id === r.bestAttemptId) || r.attempts.at(-1);
export const nextNumber = (r) =>
  Math.max(0, ...r.attempts.map((a) => a.number)) + 1;
export function saveAttempt(db, { rid, origin, edit, name, fields }) {
  const diary = structuredClone(db);
  const now = new Date().toISOString();
  let recipe = diary.recipes.find((r) => r.id === rid);
  if (!rid) {
    if (!name.trim()) throw Error("Укажи название рецепта");
    recipe = {
      id: uid(),
      name: name.trim(),
      createdAt: now,
      bestAttemptId: null,
      attempts: [],
    };
    diary.recipes.push(recipe);
  }
  const source = recipe?.attempts.find((a) => a.id === origin);
  if (!recipe || (origin && !source) || (edit && !source?.isDraft))
    throw Error("Попытка недоступна");
  const attempt = edit
    ? source
    : {
        id: uid(),
        recipeId: recipe.id,
        createdAt: now,
        number: nextNumber(recipe),
        parentAttemptId: source?.id ?? null,
      };
  Object.assign(attempt, fields, { rating: null, comment: "" });
  if (!edit) recipe.attempts.push(attempt);
  return { diary, rid: recipe.id, aid: attempt.id };
}
export function rate(db, rid, aid, rating, comment, best) {
  const diary = structuredClone(db);
  const r = diary.recipes.find((x) => x.id === rid);
  const a = r?.attempts.find((x) => x.id === aid);
  if (!a || a.isDraft || !["good", "bad", "review"].includes(rating))
    throw Error("Выбери оценку");
  a.rating = rating;
  a.comment = comment.trim();
  if (best && rating === "good") r.bestAttemptId = aid;
  else if (r.bestAttemptId === aid) r.bestAttemptId = null;
  return diary;
}
export function remove(db, rid, scope) {
  const diary = structuredClone(db);
  const r = diary.recipes.find((x) => x.id === rid);
  if (!r || !["all", "last"].includes(scope))
    throw Error("Проверь выбранный рецепт");
  if (scope === "all" || r.attempts.length === 1)
    diary.recipes = diary.recipes.filter((x) => x !== r);
  else {
    const removed = r.attempts.pop();
    if (r.bestAttemptId === removed.id) r.bestAttemptId = null;
    for (const a of r.attempts)
      if (a.parentAttemptId === removed.id) a.parentAttemptId = null;
  }
  return diary;
}
