import { expect, test } from "@playwright/test";
test("Precios desde, variantes, catálogo persistente y carrito vacío", async ({
  page,
}) => {
  await page.goto("/cl/catalogo/?q=foie&orden=price");
  const foie = page.locator("article").filter({
    has: page.getByRole("heading", { name: "Foie gras A", exact: true }),
  });
  await expect(foie.locator(".item-price")).toHaveText("Desde $55.000");
  await foie.getByRole("link", { name: "Ver Foie gras A" }).click();
  await expect(page.locator(".product-price")).toContainText("$95.000");
  await page.getByLabel(/Medio lóbulo/).check();
  await expect(page.locator(".product-price")).toContainText("$55.000");
  await page.goBack();
  await expect(page.getByRole("searchbox")).toHaveValue("foie");
  await page.reload();
  await expect(page.getByRole("searchbox")).toHaveValue("foie");
  await page.getByRole("button", { name: "Pato", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pato", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(
    page.getByRole("button", { name: "Todo", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goForward();
  await expect(
    page.getByRole("button", { name: "Pato", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/cl/");
  const hero = page.getByRole("region", { name: "Productos destacados" });
  for (let index = 0; index < 8; index++) {
    if (
      await hero.getByRole("link", { name: "Foie gras A", exact: true }).count()
    )
      break;
    await hero.getByRole("button", { name: "Foto siguiente" }).click();
  }
  await expect(hero.locator(".hero-caption")).toContainText("Desde $55.000");
  await page.goto("/pe/carrito/");
  await expect(
    page.getByRole("link", { name: "Explorar catálogo" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Preparar solicitud" }),
  ).toHaveCount(0);
});
test("Home, contexto del asesor y movimiento por capítulos", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/pe/");
  const planner = page.locator('[data-chapter="planner"]');
  await planner.getByLabel("Ingrediente").selectOption("caviar");
  await planner.getByLabel("Ocasión").selectOption("1");
  await planner.getByLabel("Comensales").fill("6");
  await expect(planner.locator(".planner-result small")).toHaveText(
    "6 comensales × 10 g por persona",
  );
  for (const [chapter, selector, animation] of [
    ["collection", ".item-photo", "plate-lift"],
    ["planner", ".planner-result", "plate-place"],
    ["recipe", ".recipe-cover", "plate-open"],
    ["story", "h2 span", "story-reveal"],
  ]) {
    const section = page.locator('[data-chapter="' + chapter + '"]');
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute("data-entered", "true");
    await expect(section.locator(selector).first()).toHaveCSS(
      "animation-name",
      animation,
    );
  }
  await planner.getByRole("link", { name: "Continuar al asesor" }).click();
  await expect(
    page.getByRole("combobox", { name: "Producto", exact: true }),
  ).toHaveValue("caviar");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(
    page.getByRole("heading", { name: "Ajusta las porciones" }),
  ).toBeFocused();
  await expect(page.getByLabel("Comensales")).toHaveValue("6");
  await expect(page.getByLabel("Gramos por persona")).toHaveValue("10");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pe/");
  await planner.scrollIntoViewIfNeeded();
  await expect(planner.locator(".planner-result")).toHaveCSS(
    "animation-name",
    "none",
  );
});
test("Cambio de mercado conserva destinos válidos", async ({ page }) => {
  await page.goto("/cl/producto/caviar/");
  await page
    .getByRole("switch", { name: "Mercado Chile", checked: true })
    .click();
  await expect(page).toHaveURL(/\/pe\/producto\/caviar/);
  const peru = page.getByRole("switch", {
    name: "Mercado Chile",
    checked: false,
  });
  await expect(peru).toHaveAccessibleDescription(
    "Comprando en Perú. Cambiar a Chile.",
  );
  await peru.press("Space");
  await expect(page).toHaveURL(/\/cl\/producto\/caviar/);
  await page.goto("/cl/producto/magret/");
  await page
    .getByRole("switch", { name: "Mercado Chile", checked: true })
    .click();
  await expect(page).toHaveURL(/\/pe\/catalogo/);
  await page.goto("/cl/recetas/magret-frutos/");
  await page
    .getByRole("switch", { name: "Mercado Chile", checked: true })
    .click();
  await expect(page).toHaveURL(/\/pe\/recetas\/$/);
});
