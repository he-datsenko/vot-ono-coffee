import { useState } from "react";
import { Dialog } from "./LeaveDialog.jsx";
export default function DeleteDialog({
  recipe: r,
  cancel,
  confirm,
  temporary,
}) {
  const [scope, setScope] = useState(null);
  const last = r.attempts.at(-1);
  return (
    <Dialog
      key={scope}
      title={scope ? "Подтвердить удаление?" : "Что удалить?"}
      cancel={cancel}
    >
      <p>«{r.name}»</p>
      {scope === "all" && (
        <p>
          Будет удалён весь рецепт. Количество попыток: {r.attempts.length}.
        </p>
      )}
      {scope === "last" && (
        <p>
          Будет удалена попытка № {last.number}
          {last.isDraft ? " (черновик)" : ""}.{" "}
          {last.id === r.bestAttemptId &&
            "Закрепление лучшей попытки будет снято. "}
          {r.attempts.length === 1 &&
            "Это единственная попытка. Вместе с ней будет удалён рецепт."}
        </p>
      )}
      {scope && temporary && (
        <p>
          Удаление действует только в текущем сеансе. Сохранённые записи могут
          появиться снова.
        </p>
      )}
      <div className="stack">
        <button className="btn" onClick={cancel}>
          Отмена
        </button>
        {scope ? (
          <button className="btn" onClick={() => confirm(scope)}>
            Удалить
          </button>
        ) : (
          <>
            <button className="btn" onClick={() => setScope("last")}>
              Удалить последнюю попытку
            </button>
            <button className="btn" onClick={() => setScope("all")}>
              Удалить весь рецепт
            </button>
          </>
        )}
      </div>
    </Dialog>
  );
}
