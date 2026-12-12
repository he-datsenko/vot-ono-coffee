import { useState } from "react";
import DrinkImage from "../components/DrinkImage.jsx";
import { validEmail } from "../services/schema.js";
export default function LoginPage({ login }) {
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    const input = e.currentTarget.elements.email;
    const email = input.value.trim().toLowerCase();
    if (!validEmail(email) || input.validity.typeMismatch) {
      setError(email ? "Проверь адрес почты" : "Укажи почту");
      input.focus();
      return;
    }
    login(email);
  }
  return (
    <main className="login">
      <section className="card login-box">
        <div className="brand">Вот оно!</div>
        <DrinkImage />
        <h1>Войти в дневник</h1>
        <p className="hint">Демонстрационный вход — без проверки почты</p>
        <form noValidate onSubmit={submit}>
          <label className="field">
            <span>Почта</span>
            <input
              className="input"
              type="email"
              name="email"
              autoComplete="email"
              autoCapitalize="none"
              placeholder="coffee@example.com"
              aria-describedby="email-error"
              aria-invalid={!!error}
            />
          </label>
          <small id="email-error" role="alert" className="error">
            {error}
          </small>
          <button className="btn btn-primary wide">Войти</button>
        </form>
        <p className="hint">
          При первом входе создадим локальный профиль. Данные хранятся в этом
          браузере.
        </p>
      </section>
    </main>
  );
}
