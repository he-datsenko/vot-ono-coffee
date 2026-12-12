import RecipeCard from "../components/RecipeCard.jsx";
import DrinkImage from "../components/DrinkImage.jsx";
import MigrationCard from "../components/MigrationCard.jsx";
export default function HomePage({ model, open, create, showLegacy, onLater }) {
  const recipes = [...model.db.recipes].sort((a, b) =>
    b.attempts.at(-1).createdAt.localeCompare(a.attempts.at(-1).createdAt),
  );
  return (
    <>
      <img
        className="shelf"
        src={import.meta.env.BASE_URL + "images/shelf.png"}
        alt=""
      />
      {model.legacy && showLegacy && (
        <MigrationCard model={model} onLater={onLater} />
      )}
      <div className="heading">
        <h1>Мои рецепты</h1>
        {recipes.length > 0 && (
          <button className="btn btn-primary" onClick={create}>
            + Новый рецепт
          </button>
        )}
      </div>
      {recipes.length ? (
        <div className="grid">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} open={open} />
          ))}
        </div>
      ) : (
        <div className="card empty">
          <DrinkImage />
          <h2>Здесь будут твои рецепты</h2>
          <button className="btn btn-primary" onClick={create}>
            Создать первый рецепт
          </button>
        </div>
      )}
    </>
  );
}
