import { test, expect } from "@playwright/test";

const email = "coffee@example.org";
const recipe = "Утренний";
const button = (page, name) => page.getByRole("button", { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

async function submitEmail(page, address) {
  await page.getByLabel("Почта").fill(address);
  await button(page, "Войти").click();
}

async function login(page, address) {
  await submitEmail(page, address);
  await expect(page.getByText(address, { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Мои рецепты" }),
  ).toBeVisible();
}

async function createRecipe(page) {
  await button(page, "Создать первый рецепт").click();
  await page.getByLabel("Название рецепта").fill(recipe);
  await page.getByLabel("Название кофе").fill("Бразилия");
  await page.getByLabel("Количество кофе").fill("2,5");
  await page.getByLabel("Вода, мл").fill("150");
  await page.getByLabel("Длительность помола").fill("10");
  await button(page, "Сохранить попытку").click();
  await expect(page.getByRole("heading", { name: recipe })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Попытка № 1" }),
  ).toBeVisible();
}

test("Сравнение помола и сохранение лучшей попытки после перезагрузки", async ({
  page,
}) => {
  await login(page, email);
  await createRecipe(page);
  await button(page, "Оценить").click();
  await page.getByLabel("Вкусно", { exact: true }).check();
  await page.getByLabel("Сделать лучшей попыткой").check();
  await button(page, "Сохранить оценку").click();
  await expect(page.getByText(/Лучший вариант/)).toBeVisible();

  await button(page, "Повторить с изменениями").click();
  await page.getByLabel("Длительность помола").fill("15");
  await button(page, "Сохранить попытку").click();
  await button(page, "Сравнить").click();
  await expect(
    page.getByRole("heading", { name: "Сравнение попыток" }),
  ).toBeVisible();
  const grind = page
    .locator(".compare-row")
    .filter({ hasText: "Длительность помола" });
  await expect(grind).toBeVisible();
  await expect(grind).toHaveText(/№ 1\s*10 с\s*№ 2\s*15 с/);

  await page.reload();
  await page.getByRole("button", { name: /Утренний/ }).click();
  await expect(page.getByRole("heading", { name: recipe })).toBeVisible();
  await page.getByText("История попыток · 2").click();
  const first = page.getByRole("button", { name: /Попытка № 1/ });
  await expect(first).toContainText("Лучшая");
  await expect(first).toContainText("Вкусно");
  await page.getByRole("button", { name: /Попытка № 2/ }).click();
  await expect(
    page.getByRole("heading", { name: "Попытка № 2" }),
  ).toBeVisible();
  await expect(page.getByText("15 с", { exact: true })).toBeVisible();
});

test("Адрес без @ не открывает дневник", async ({ page }) => {
  await submitEmail(page, "coffee.example.org");
  await expect(page.getByRole("alert")).toHaveText("Проверь адрес почты");
  await expect(button(page, "Войти")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Мои рецепты" })).toHaveCount(
    0,
  );
});

test("Рецепт доступен только в исходном профиле", async ({ page }) => {
  await login(page, email);
  await createRecipe(page);
  await button(page, "Выйти").click();
  await login(page, "tea@example.org");
  await expect(button(page, "Создать первый рецепт")).toBeVisible();
  await expect(page.getByText(recipe, { exact: true })).toHaveCount(0);
  await button(page, "Выйти").click();
  await login(page, email);
  await page.getByRole("button", { name: /Утренний/ }).click();
  await expect(page.getByRole("heading", { name: recipe })).toBeVisible();
  await expect(page.getByText("10 с", { exact: true })).toBeVisible();
});

test("Иллюстрации открываются из папки сайта", async ({ page, baseURL }) => {
  await expect(
    page.getByRole("heading", { name: "Войти в дневник" }),
  ).toBeVisible();
  await expect(page.locator("img.cup")).toBeVisible();
  const images = ["hot-black", "hot-milk", "cold-black", "cold-milk", "shelf"];
  for (const name of images) {
    const url = new URL("images/" + name + ".png", baseURL).href;
    await page.evaluate(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
    }, url);
  }
  await expect(page.locator("img.cup")).toHaveAttribute(
    "src",
    "/vot-ono-coffee/images/hot-black.png",
  );
  await login(page, email);
  await expect(page.locator("img.shelf")).toBeVisible();
  await expect(page.locator("img.shelf")).toHaveAttribute(
    "src",
    "/vot-ono-coffee/images/shelf.png",
  );
});
