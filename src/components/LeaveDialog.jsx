import { useEffect, useRef } from "react";
export function Dialog({ title, children, cancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={cancel}>
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
export default function LeaveDialog({ exit, rating, save, discard, cancel }) {
  return (
    <Dialog
      title={rating ? "Сохранить оценку?" : "Сохранить приготовление?"}
      cancel={cancel}
    >
      <p>В форме есть несохранённые изменения.</p>
      <div className="stack">
        <button className="btn btn-primary" onClick={save}>
          {rating
            ? "Сохранить оценку"
            : exit
              ? "Сохранить черновик и выйти"
              : "Сохранить черновик"}
        </button>
        <button className="btn" onClick={discard}>
          Выйти без сохранения
        </button>
        <button className="btn btn-ghost" onClick={cancel}>
          Продолжить
        </button>
      </div>
    </Dialog>
  );
}
