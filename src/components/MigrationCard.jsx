import { emptyTarget } from "../services/migration.js";
export default function MigrationCard({ model, onLater }) {
  const allowed = emptyTarget(model.db);
  return (
    <section className="card migration">
      <h2>Найдены прежние записи</h2>
      <p>
        Количество рецептов: {model.legacy.recipes.length}. Профиль:{" "}
        {model.user.email}
      </p>
      <p>
        Перенесём рецепты, историю, оценки и настройки в этот локальный профиль.
      </p>
      {!allowed && <p className="hint">Для привязки выбери пустой профиль</p>}
      <div className="actions">
        <button
          className="btn btn-primary"
          disabled={!allowed}
          onClick={model.attach}
        >
          Привязать к этому профилю
        </button>
        <button className="btn" onClick={onLater}>
          Позже
        </button>
      </div>
    </section>
  );
}
