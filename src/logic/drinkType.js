export function drinkType({ isCold, ingredients }) {
  const milk = ingredients.some((i) => i.isMilk);
  return {
    image: (isCold ? "cold-" : "hot-") + (milk ? "milk" : "black"),
    label: isCold
      ? milk
        ? "Холодный с молоком"
        : "Холодный чёрный"
      : milk
        ? "С молоком"
        : "Чёрный",
  };
}
