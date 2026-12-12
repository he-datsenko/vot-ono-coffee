import test from "node:test";
import assert from "node:assert/strict";
import { decode, defaults, emptyApp } from "../src/services/schema.js";
import { signIn, signOut } from "../src/services/auth.js";
import { attachLegacy } from "../src/services/migration.js";
import {
  readStore,
  writeStore,
  KEY,
  OLD_KEY,
} from "../src/services/storage.js";
import { saveAttempt, rate } from "../src/logic/recipes.js";
function storage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
}
const email = "beans@example.org";
test("Вход и нормализация адреса, два независимых профиля", () => {
  assert.throws(() => signIn(emptyApp(), "bad"));
  const first = signIn(emptyApp(), " BEANS@example.org ");
  const db = first.dataByUser[first.session.currentUserId];
  db.settings = { coffee: "Бразилия", grind: 15 };
  db.ingredients.push({ id: "coco", name: "Кокос", isMilk: true });
  const second = signIn(signOut(first), "another@example.org");
  assert.deepEqual(second.dataByUser[second.session.currentUserId], defaults());
  const back = signIn(signOut(second), email);
  assert.equal(back.users.length, 2);
  assert.deepEqual(back.dataByUser[back.session.currentUserId], db);
});
test("Перенос только после согласия, сбой, повтор и перезапуск", () => {
  const disk = storage();
  const fields = {
    coffee: "А",
    amount: 2,
    unit: "ч. л.",
    waterMode: "ml",
    water: 100,
    grind: 10,
    ingredients: [],
    isCold: false,
    isDraft: false,
  };
  const first = saveAttempt(defaults(), { name: "Тест", fields });
  const best = rate(first.diary, first.rid, first.aid, "good", "да", true);
  const old = saveAttempt(best, {
    rid: first.rid,
    origin: first.aid,
    fields,
  }).diary;
  old.settings = { coffee: "А", grind: 10 };
  old.ingredients.push({ id: "user1", name: "Корица", isMilk: false });
  disk.setItem(OLD_KEY, JSON.stringify(old));
  const start = readStore(disk);
  const state = signIn(start.state, email);
  const id = state.session.currentUserId;
  const { store } = writeStore(start, state, "login", disk);
  assert.deepEqual(readStore(disk).state.dataByUser[id], defaults());
  assert.equal(store.state.legacyMigration.status, "pending");
  const busy = structuredClone(state);
  busy.dataByUser[id].settings.coffee = "А";
  assert.throws(() => attachLegacy(busy, old));
  const next = attachLegacy(state, store.legacy);
  const full = {
    ...disk,
    setItem() {
      throw Error("quota");
    },
  };
  assert.ok(writeStore(store, next, "attach", full).error);
  assert.deepEqual(readStore(disk).state, state);
  writeStore(store, next, "attach", disk);
  const after = readStore(disk);
  assert.deepEqual(after.state.dataByUser[id], old);
  assert.equal(after.legacy, null);
  assert.throws(() => attachLegacy(after.state, old));
  assert.equal(disk.getItem(OLD_KEY), JSON.stringify(old));
});
test("Устаревшая вкладка не может перезаписать нового пользователя", () => {
  const disk = storage(),
    before = readStore(disk);
  const first = writeStore(
    before,
    signIn(before.state, email),
    "login",
    disk,
  ).store;
  const next = signIn(first.state, "other@example.org");
  writeStore(first, next, "login", disk);
  assert.ok(writeStore(first, signOut(first.state), "logout", disk).changed);
  assert.deepEqual(readStore(disk).state, next);
});
test("Повреждённые данные защищены, неизвестная сессия закрывается", () => {
  const disk = storage();
  disk.setItem(KEY, "{");
  const start = readStore(disk);
  assert.ok(start.locked);
  writeStore(start, signIn(start.state, email), "login", disk);
  assert.equal(disk.getItem(KEY), "{");
  const state = signIn(emptyApp(), email);
  state.session.currentUserId = "absent";
  assert.equal(decode(JSON.stringify(state)).session.currentUserId, null);
  const old = storage();
  old.setItem(OLD_KEY, "{");
  assert.ok(readStore(old).warning);
  assert.equal(readStore(old).legacy, null);
});
test("Ошибка удаления отменяет операцию, ошибка выхода закрывает доступ", () => {
  const disk = storage();
  const state = signIn(emptyApp(), email);
  const { store } = writeStore(readStore(disk), state, "login", disk);
  const broken = {
    ...disk,
    setItem() {
      throw Error("quota");
    },
  };
  assert.ok(writeStore(store, state, "delete", broken).error);
  const exit = writeStore(store, signOut(state), "logout", broken);
  assert.equal(exit.store.state.session.currentUserId, null);
  assert.ok(exit.message);
  assert.deepEqual(readStore(disk).state, state);
});
