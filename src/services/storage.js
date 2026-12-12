import { decode, emptyApp, validDiary } from "./schema.js";
export const KEY = "vot-ono-app-v2",
  OLD_KEY = "vot-ono-diary-v1";
const temporary = "Вход и записи сохранятся только на время текущего сеанса.";
export function readStore(storage = browserStorage()) {
  const result = {
    state: emptyApp(),
    raw: null,
    legacy: null,
    warning: "",
    locked: false,
    temporary: false,
  };
  try {
    result.raw = storage.getItem(KEY);
    result.state = decode(result.raw);
  } catch {
    return {
      ...result,
      locked: true,
      temporary: true,
      warning:
        "Не удалось прочитать данные. Хранилище защищено от перезаписи. " +
        temporary,
    };
  }
  if (result.state.legacyMigration.status !== "done") {
    try {
      const raw = storage.getItem(OLD_KEY);
      result.state.legacyMigration.status =
        raw === null ? "not-found" : "pending";
      if (raw !== null) {
        const diary = JSON.parse(raw);
        if (!validDiary(diary)) throw Error();
        result.legacy = diary;
      }
    } catch {
      result.warning =
        "Прежний дневник недоступен или повреждён. Привязка приостановлена.";
    }
  }
  return result;
}
export function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
export function writeStore(
  store,
  state,
  mode = "edit",
  storage = browserStorage(),
) {
  if (store.temporary && mode === "delete") {
    return { store: { ...store, state, locked: true }, message: "Удалено только в этом сеансе." };
  }
  if (!store.locked) {
    try {
      if (
        storage.getItem(KEY) !== store.raw ||
        (mode === "attach" &&
          JSON.stringify(JSON.parse(storage.getItem(OLD_KEY))) !==
            JSON.stringify(store.legacy))
      ) {
        return { changed: true, store: readStore(storage) };
      }
      const raw = JSON.stringify(state);
      decode(raw);
      storage.setItem(KEY, raw);
      return {
        store: {
          ...store,
          state,
          raw,
          temporary: false,
          legacy: mode === "attach" ? null : store.legacy,
        },
      };
    } catch {
      if (mode === "saveExit" && !store.temporary)
        return {
          error: "Не удалось сохранить изменения. Дневник остаётся открытым.",
        };
      if (mode === "attach")
        return {
          error:
            "Не удалось записать привязку. Прежний дневник сохранён. Можно повторить попытку.",
        };
      if (mode === "delete" && !store.temporary)
        return { error: "Удаление отменено. Записать изменения не удалось." };
    }
  }
  if (mode === "attach")
    return { error: "Привязка требует доступа к хранилищу." };
  return {
    store: { ...store, state, temporary: true },
    message:
      mode === "logout" || mode === "saveExit"
        ? "После перезапуска прежняя сессия может восстановиться."
        : temporary,
  };
}
export function subscribe(refresh) {
  const listener = (e) => {
    if ([KEY, OLD_KEY, null].includes(e.key)) refresh();
  };
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}
