import { useEffect, useRef, useState } from "react";
import {
  browserStorage,
  readStore,
  writeStore,
  subscribe,
} from "./services/storage.js";
import { signIn, signOut } from "./services/auth.js";
import { attachLegacy } from "./services/migration.js";
export function useDiary() {
  const [store, setStore] = useState(() => readStore(browserStorage()));
  const live = useRef(store);
  const [revision, reset] = useState(0);
  const [warning, warn] = useState("");
  const [notice, notify] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => notify(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);
  function replace(next) {
    live.current = next;
    setStore(next);
  }
  function refresh(next) {
    replace(next);
    reset((n) => n + 1);
    notify("");
    warn("Данные изменились в другой вкладке. Открыта актуальная сессия.");
  }
  useEffect(
    () =>
      subscribe(() => {
        const next = readStore(browserStorage());
        if (
          next.raw !== live.current.raw ||
          JSON.stringify(next.legacy) !== JSON.stringify(live.current.legacy)
        )
          refresh(next);
      }),
    [],
  );
  function commit(state, mode, message) {
    if (store !== live.current) return false;
    const result = writeStore(store, state, mode);
    if (result.changed) {
      refresh(result.store);
      return false;
    }
    notify("");
    if (result.error) {
      warn(result.error);
      return false;
    }
    replace(result.store);
    warn(result.message || "");
    if (!result.store.temporary) notify(message || "");
    return true;
  }
  const { state } = store;
  const user = state.users.find((u) => u.id === state.session.currentUserId);
  function save(diary, message, mode = "edit") {
    if (!user) return false;
    const next = {
      ...state,
      dataByUser: { ...state.dataByUser, [user.id]: diary },
    };
    return commit(mode === "saveExit" ? signOut(next) : next, mode, message);
  }
  return {
    user,
    db: user ? state.dataByUser[user.id] : null,
    legacy: store.legacy,
    temporary: store.temporary,
    revision,
    notice,
    warning: [
      store.warning,
      warning,
      store.temporary ? "Изменения действуют только до закрытия страницы." : "",
    ]
      .filter(Boolean)
      .join(" "),
    save,
    login: (email) => commit(signIn(state, email), "login"),
    logout: () => commit(signOut(live.current.state), "logout"),
    attach: () =>
      commit(
        attachLegacy(state, store.legacy),
        "attach",
        "Прежние записи привязаны",
      ),
  };
}
