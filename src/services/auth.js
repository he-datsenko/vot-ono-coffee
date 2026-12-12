import { defaults, uid, validEmail } from "./schema.js";
export function signIn(state, input) {
  const email = input.trim().toLowerCase();
  if (!validEmail(email))
    throw Error(email ? "Проверь адрес почты" : "Укажи почту");
  const existing = state.users.find((user) => user.email === email);
  if (existing) return { ...state, session: { currentUserId: existing.id } };
  const user = { id: uid(), email, createdAt: new Date().toISOString() };
  return {
    ...state,
    users: [...state.users, user],
    session: { currentUserId: user.id },
    dataByUser: { ...state.dataByUser, [user.id]: defaults() },
  };
}
export function signOut(state) {
  return { ...state, session: { currentUserId: null } };
}
