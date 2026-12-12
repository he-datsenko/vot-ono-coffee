import { defaults, validDiary } from "./schema.js";
export function emptyTarget(db) {
  const standard = defaults().ingredients;
  return (
    !db.recipes.length &&
    !db.settings.coffee &&
    db.settings.grind == null &&
    db.ingredients.length === standard.length &&
    standard.every((i) =>
      db.ingredients.some(
        (x) => x.id === i.id && x.name === i.name && x.isMilk === i.isMilk,
      ),
    )
  );
}
export function attachLegacy(state, legacy) {
  const id = state.session.currentUserId;
  if (
    !id ||
    state.legacyMigration.status !== "pending" ||
    !emptyTarget(state.dataByUser[id]) ||
    !validDiary(legacy)
  )
    throw Error("Для привязки выбери пустой профиль");
  return {
    ...state,
    dataByUser: { ...state.dataByUser, [id]: structuredClone(legacy) },
    legacyMigration: { status: "done", ownerUserId: id },
  };
}
