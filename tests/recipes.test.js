import test from "node:test";
import assert from "node:assert/strict";
import { defaults, validDiary } from "../src/services/schema.js";
import { rate, remove, saveAttempt, chosen } from "../src/logic/recipes.js";
import {
  prepare,
  setCoffee,
  setGrind,
  customIngredient,
} from "../src/logic/preparation.js";
import { comparisonRows } from "../src/logic/comparison.js";
import { drinkType } from "../src/logic/drinkType.js";
const input = {
  coffee: "Бразилия",
  amount: "2,5",
  unit: "ч. л.",
  waterMode: "ml",
  water: "150",
  grind: "10",
  ingredients: [],
  isCold: false,
};
const { fields } = prepare(input, false);
function two() {
  const first = saveAttempt(defaults(), { name: "Утро", fields });
  const best = rate(first.diary, first.rid, first.aid, "good", "Нежный", true);
  const second = saveAttempt(best, {
    rid: first.rid,
    origin: first.aid,
    fields: { ...fields, grind: 15 },
  });
  return { first, best, second };
}
test("Дроби, отметка воды, незаполненный помол и валидация", () => {
  assert.equal(fields.amount, 2.5);
  assert.equal(
    prepare({ ...input, waterMode: "mark", water: "до края" }, false).fields
      .water,
    "до края",
  );
  assert.equal(prepare({ ...input, grind: "" }, false).fields.grind, null);
  for (const amount of ["0", "-1", "abc", ""])
    assert.ok(prepare({ ...input, amount }, false).errors.amount);
});
test("Черновик можно продолжить с сохранением ID и даты", () => {
  const draft = prepare({ ...input, coffee: "", amount: "", water: "" }, true);
  assert.deepEqual(draft.errors, {});
  const before = saveAttempt(defaults(), {
    name: "Утро",
    fields: draft.fields,
  });
  const after = saveAttempt(before.diary, {
    rid: before.rid,
    origin: before.aid,
    edit: true,
    fields,
  });
  assert.equal(before.aid, after.aid);
  assert.equal(
    chosen(before.diary.recipes[0]).createdAt,
    chosen(after.diary.recipes[0]).createdAt,
  );
  assert.equal(after.diary.recipes[0].attempts.length, 1);
});
test("Повтор, сравнение и закрепление", () => {
  const { second, best } = two();
  const r = second.diary.recipes[0];
  const [a, b] = r.attempts;
  assert.equal(chosen(r), a);
  assert.equal(b.rating, null);
  assert.equal(b.comment, "");
  assert.equal(b.parentAttemptId, a.id);
  assert.equal(best.recipes[0].attempts.length, 1);
  assert.deepEqual(comparisonRows(a, b)[1].slice(1), ["10 с", "15 с"]);
  assert.ok(validDiary(second.diary));
  assert.equal(
    rate(second.diary, r.id, a.id, "review", "", false).recipes[0]
      .bestAttemptId,
    null,
  );
});
test("Удаление второй попытки и всего рецепта", () => {
  const { second, best } = two();
  assert.deepEqual(remove(second.diary, second.rid, "last"), best);
  assert.equal(remove(second.diary, second.rid, "all").recipes.length, 0);
  const pinned = rate(second.diary, second.rid, second.aid, "good", "", true);
  assert.equal(
    remove(pinned, second.rid, "last").recipes[0].bestAttemptId,
    null,
  );
  assert.equal(remove(best, second.rid, "last").recipes.length, 0);
});
test("Смена текущей пачки, помол и свои ингредиенты", () => {
  const db = setGrind(setCoffee(defaults(), "А"), "А", "10,5");
  assert.equal(db.settings.grind, 10.5);
  assert.equal(setCoffee(db, "Б").settings.grind, null);
  assert.throws(() => customIngredient(db, "молоко", true));
  assert.equal(customIngredient(db, "Кокос", true).isMilk, true);
});
test("Четыре рисунка по температуре и молочной добавке", () => {
  for (const isCold of [true, false])
    for (const isMilk of [true, false]) {
      assert.equal(
        drinkType({ isCold, ingredients: [{ isMilk }] }).image,
        (isCold ? "cold-" : "hot-") + (isMilk ? "milk" : "black"),
      );
    }
});
