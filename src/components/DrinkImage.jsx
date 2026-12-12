import { drinkType } from "../logic/drinkType.js";
export default function DrinkImage({
  attempt = { ingredients: [] },
  preview = false,
}) {
  const { image, label } = drinkType(attempt);
  const cup = (
    <img
      className="cup"
      src={"/images/" + image + ".png"}
      alt={preview ? "" : label}
    />
  );
  return preview ? (
    <div className="drink-preview">
      {cup}
      <p>{label}</p>
    </div>
  ) : (
    cup
  );
}
