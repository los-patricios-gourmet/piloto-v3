import { test, expect } from "@playwright/test";

test("Primera entrada y navegación con animaciones activas", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".opening")).toHaveCount(0);
  await page.getByRole("link", { name: "Perú" }).click();
  await expect(page.locator(".hero-caption").getByRole("link")).toHaveText(
    "Caviar Uraqi",
  );
  await page.getByRole("button", { name: "Foto anterior" }).click();
  await expect(page.locator(".hero-caption").getByRole("link")).toHaveText(
    "Trufa congelada",
  );
  await expect(page.locator(".opening")).toHaveCount(0);
});
test("Chile: catálogo, formato, solicitud y persistencia por mercado", async ({
  page,
}) => {
  await page.goto("/cl/catalogo/");
  await expect(page.getByText("10 productos")).toBeVisible();
  await page.getByRole("searchbox").fill("uraqi");
  await expect(page.getByText("1 producto", { exact: true })).toBeVisible();
  await page
    .getByRole("link", { name: "Ver Caviar Uraqi", exact: true })
    .click();
  await page.getByLabel("Lata de 30 g").check();
  await expect(page.getByText("$60.000", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Añadir al carrito", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.goto("/cl/checkout/");
  await page.getByLabel("Nombre").fill("Persona de prueba");
  await page.getByLabel("Correo").fill("ejemplo@example.test");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page
    .getByLabel("Dirección o información de entrega")
    .fill("Dirección de prueba");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Preparar solicitud" }).click();
  await expect(
    page.getByRole("heading", { name: "Solicitud preparada" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Abrir WhatsApp" }),
  ).toHaveAttribute("href", /56977661627/);
  await page.goto("/pe/carrito/");
  await expect(page.getByText(/selección está vacía/)).toBeVisible();
  await page.goto("/cl/carrito/");
  await expect(page.getByText("Lata de 30 g")).toBeVisible();
});
test("Perú: receta, asesor precargado y cotización sin precio", async ({
  page,
}) => {
  await page.goto("/pe/recetas/trufa-pasta/");
  await page.getByRole("link", { name: "Calcular porciones" }).first().click();
  await expect(page.getByLabel("Producto")).toHaveValue("fresca");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Calcular porciones" }).click();
  await expect(page.getByRole("heading", { name: "12 g" })).toBeVisible();
  await page.getByRole("button", { name: "Añadir recomendación" }).click();
  await expect(page.getByText("Sin importes confirmados")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("spinbutton")).toHaveValue(
    "0.02",
  );
});
for (const width of [320, 430, 768, 1440]) {
  test(`Navegación y hero a ${width} px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    for (const market of ["pe", "cl"]) {
      await page.goto(`/${market}/`);
      if (width <= 950) {
        await page.getByRole("button", { name: "Menú" }).click();
        await expect(
          page
            .getByRole("navigation", { name: "Navegación móvil" })
            .getByRole("link", { name: "Recetas" }),
        ).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(
          page.getByRole("navigation", { name: "Navegación móvil" }),
        ).toBeHidden();
      }
      const before = await page
        .getByRole("heading", { level: 1 })
        .boundingBox();
      await page.getByRole("button", { name: "Foto anterior" }).click();
      const region = page.getByRole("region", { name: "Productos destacados" });
      const counter = region.getByText(/^\d+ \/ \d+$/);
      const total = (await counter.innerText()).split(" / ")[1];
      await expect(counter).toHaveText(total + " / " + total);
      await expect(region.locator(".photo-placeholder")).toHaveCount(0);
      const after = await page.getByRole("heading", { level: 1 }).boundingBox();
      expect(after?.x).toBe(before?.x);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (width === 430 || width === 1440)
        await page.screenshot({
          path: info.outputPath(`${market}-${width}.png`),
        });
    }
  });
}
