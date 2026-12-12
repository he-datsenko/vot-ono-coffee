export default function ProfileBar({ email, onExit }) {
  return (
    <header>
      <span className="brand">Вот оно!</span>
      <div className="account">
        <small>{email}</small>
        <button className="btn btn-ghost" onClick={onExit}>
          Выйти
        </button>
      </div>
    </header>
  );
}
