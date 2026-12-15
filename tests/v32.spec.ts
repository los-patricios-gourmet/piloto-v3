import { expect, test, type Page } from "@playwright/test";
const moduleButton = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Módulos de administración" })
    .getByRole("button", { name, exact: true });
async function openAdmin(page: Page) {
  await page.goto("/admin-demo/");
  await expect(
    page.getByRole("heading", { name: "Resumen", exact: true }),
  ).toBeVisible();
}
async function checkout(page: Page, market: string, kind: string) {
  await page.goto(`/${market}/checkout/`);
  await page.getByLabel("Nombre").fill("Prueba de interfaz");
  await page.getByLabel("Correo").fill("interfaz@example.test");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page
    .getByLabel("Dirección o información de entrega")
    .fill("Dirección ficticia");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Preparar solicitud" }).click();
  await page.getByRole("button", { name: `Registrar ${kind} demo` }).click();
  await expect(
    page.getByRole("button", { name: "Demostración registrada" }),
  ).toBeDisabled();
}
test("Historia, footer, bolsa y asesor rápido en ambos mercados", async ({
  page,
}, info) => {
  for (const country of ["pe", "cl"]) {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(`/${country}/nosotros/`);
    const headline = page.getByRole("heading", { level: 1 });
    await expect(headline).toHaveText(
      "Una familia. Dos países. El mismo amor por la buena mesa.",
    );
    expect(
      await headline.evaluate((node) =>
        [...node.children].every(
          (line) => line.scrollWidth <= line.clientWidth + 1,
        ),
      ),
    ).toBeTruthy();
    await expect(page.locator(".story-followup #solidaridad")).toBeVisible();
    await expect(
      page
        .locator(".story-followup #contacto")
        .getByRole("link", { name: "WhatsApp" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Administración — Demo" }),
    ).toHaveAttribute("href", /^\/admin-demo\/?$/);
    await expect(page.locator(".copyright")).toContainText(
      "Todos los derechos reservados",
    );
    await expect(
      page.getByRole("button", { name: /Carrito, / }).locator("svg"),
    ).toBeVisible();
    await page.screenshot({
      path: info.outputPath(country + "-historia-320.png"),
      fullPage: true,
    });
    await page.goto(`/${country}/`);
    const planner = page.locator(".planner");
    const guests = planner.getByLabel("Comensales");
    for (const input of ["", "0", "-4", "2.5", "201"]) {
      await guests.fill(input);
      await expect(
        planner.getByRole("button", { name: /Continuar al asesor/ }),
      ).toBeDisabled();
      await expect(guests).toHaveAttribute("aria-invalid", "true");
    }
    await guests.fill("200");
    await expect(
      planner.getByRole("link", { name: /Continuar al asesor/ }),
    ).toHaveAttribute("href", /comensales=200/);
    await page.goto(`/${country}/catalogo/`);
    expect(
      await page
        .locator(".catalogue .item-photo")
        .evaluateAll((cards) =>
          cards.every(
            (node) =>
              Math.abs(node.clientWidth / node.clientHeight - 4 / 3) < 0.08,
          ),
        ),
    ).toBeTruthy();
    await page.screenshot({
      path: info.outputPath(country + "-catalogo-320.png"),
      fullPage: true,
    });
  }
});
test("Introducción de sesión y composiciones de salida y entrada", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const opening = page.getByRole("button", { name: "Saltar introducción" });
  await expect(opening).toBeVisible();
  await page.screenshot({
    path: info.outputPath("marca.png"),
    animations: "allow",
  });
  await opening.click();
  await expect(opening).toBeHidden();
  await page.evaluate(() => {
    const stage = document.querySelector(".route-stage")!;
    const frames: string[] = [];
    const observer = new MutationObserver(() =>
      frames.push(
        stage.getAttribute("data-phase") +
          " " +
          stage.getAttribute("data-composition"),
      ),
    );
    observer.observe(stage, { attributes: true });
    Object.assign(window, { framesLpg: frames });
  });
  await page.getByRole("link", { name: "Perú", exact: true }).click();
  await expect(page).toHaveURL(/\/pe\/$/);
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "framesLpg")))
    .toEqual(expect.arrayContaining(["leave arrival", "enter arrival"]));
  await page.getByRole("link", { name: /Explorar la colección/ }).click();
  await expect(page).toHaveURL(/\/pe\/catalogo\/$/);
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "framesLpg")))
    .toEqual(expect.arrayContaining(["leave collection", "enter collection"]));
  await page.goBack();
  await expect(page).toHaveURL(/\/pe\/$/);
  await page.reload();
  await expect(opening).toHaveCount(0);
});
test("Administración: categoría, alta, precio, inventario y ficha enlazada", async ({
  page,
}, info) => {
  await openAdmin(page);
  await page.screenshot({
    path: info.outputPath("admin-dashboard.png"),
    fullPage: true,
  });
  await moduleButton(page, "Categorías").click();
  await page.getByRole("button", { name: "Nueva categoría" }).click();
  await page.getByLabel("Nombre", { exact: true }).fill("Selección de prueba");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(
    page.getByText("Selección de prueba", { exact: true }),
  ).toBeVisible();
  await moduleButton(page, "Productos").click();
  await page.getByRole("button", { name: "Nuevo producto" }).click();
  await page.getByLabel("Nombre comercial").fill("Producto QA");
  await page
    .getByRole("dialog")
    .getByLabel("Categoría")
    .selectOption({ label: "Selección de prueba" });
  await page
    .getByLabel("Descripción breve")
    .fill("Selección ficticia de demostración.");
  await page
    .getByRole("combobox", { name: /^Fotografía/ })
    .selectOption("caviar-lata");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await moduleButton(page, "Presentaciones y precios").click();
  await page.getByRole("button", { name: "Nueva presentación" }).click();
  await page
    .getByRole("dialog")
    .getByRole("combobox", { name: /^Producto/ })
    .selectOption({ label: "Producto QA" });
  await page.getByLabel("Presentación", { exact: true }).fill("Formato QA");
  await page.getByLabel("Precio CLP").fill("1000");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await moduleButton(page, "Inventario").click();
  await page.getByRole("searchbox").fill("Producto QA");
  await page.getByRole("button", { name: /Movimientos/ }).click();
  await page.getByLabel("Cantidad", { exact: true }).fill("8");
  await page.getByLabel("Motivo").fill("Ajuste ficticio");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("8 unidad · demo")).toBeVisible();
  await page.screenshot({
    path: info.outputPath("admin-inventario.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 900 });
  const movement = page.getByRole("button", { name: /Movimientos/ });
  await expect(movement).toBeVisible();
  expect(
    await movement.evaluate(
      (node) => node.getBoundingClientRect().right <= innerWidth,
    ),
  ).toBeTruthy();
  await page.screenshot({
    path: info.outputPath("admin-inventario-movil.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/cl/catalogo/?q=Producto+QA");
  await page.getByRole("link", { name: "Ver Producto QA" }).click();
  await expect(page).toHaveURL(/\/producto\/demo\/\?item=producto-qa/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Producto QA" }),
  ).toBeVisible();
  await expect(page.getByText("Stock de demostración: 8 unidad")).toBeVisible();
  await page
    .getByRole("button", { name: "Añadir al carrito", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByText("Formato QA")).toBeVisible();
  await page.keyboard.press("Escape");
  await checkout(page, "cl", "pedido");
  await openAdmin(page);
  await moduleButton(page, "Pedidos").click();
  const row = page.getByRole("row").filter({ hasText: "PED-" });
  await expect(row).toContainText("$1.000");
  await row.getByRole("button").click();
  await page
    .getByRole("combobox", { name: /^Estado/ })
    .last()
    .selectOption("En despacho");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(row).toContainText("En despacho");
  await page.screenshot({
    path: info.outputPath("admin-pedidos.png"),
    fullPage: true,
  });
  await moduleButton(page, "Clientes").click();
  await expect(page.getByText("cliente@example.invalid")).toBeVisible();
  await expect(page.getByText("interfaz@example.test")).toHaveCount(0);
  await moduleButton(page, "Productos").click();
  await page.getByRole("searchbox").fill("Producto QA");
  await page.getByRole("button", { name: "Editar Producto QA" }).click();
  await page.getByLabel("Visible en la tienda").uncheck();
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await page.goto("/cl/carrito/");
  await expect(
    page.getByText(/Algunas presentaciones cambiaron/),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Preparar solicitud" }),
  ).toHaveCount(0);
  await openAdmin(page);
  await page.getByRole("button", { name: "Restablecer mercado" }).click();
  await page
    .getByRole("button", { name: "Restablecer datos", exact: true })
    .click();
  await expect(page.getByText("Datos iniciales restaurados")).toBeVisible();
  await moduleButton(page, "Productos").click();
  await page.getByRole("searchbox").fill("Producto QA");
  await expect(page.getByText("Sin resultados para esta vista.")).toBeVisible();
});
test("Administración: encuadres, recetas, portada y cotización peruana", async ({
  page,
}, info) => {
  await openAdmin(page);
  await moduleButton(page, "Fotografías").click();
  await page
    .getByRole("button", { name: "Encuadre · caviar-lata", exact: true })
    .click();
  await page.getByRole("combobox", { name: /^Ajuste/ }).selectOption("contain");
  await page
    .getByLabel("Texto alternativo")
    .fill("Caviar para revisar el encuadre");
  await page.screenshot({ path: info.outputPath("admin-encuadre.png") });
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await page.goto("/cl/catalogo/?q=uraqi");
  const cropped = page.getByRole("img", {
    name: /Caviar para revisar el encuadre/,
  });
  await expect(cropped).toHaveCSS("object-fit", "contain");
  await openAdmin(page);
  await moduleButton(page, "Recetas").click();
  await page.getByRole("button", { name: "Nueva receta" }).click();
  await page.getByLabel("Título", { exact: true }).fill("Receta QA");
  await page
    .getByLabel("Descripción", { exact: true })
    .fill("Una receta creada desde el panel.");
  await page.getByLabel(/Ingredientes, uno/).fill("Caviar");
  await page.getByLabel(/Preparación, un paso/).fill("Servir");
  await page.getByLabel("Porciones").fill("2");
  await page.getByLabel("Publicar receta").check();
  await page.getByLabel("Destacar en Inicio").check();
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await moduleButton(page, "Home y configuración").click();
  await page.getByRole("button", { name: "Editar Home" }).click();
  await expect(page.getByRole("dialog").getByText("Receta QA")).toBeVisible();
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await page.goto("/cl/recetas/");
  const recipe = page.getByRole("article").filter({ hasText: "Receta QA" });
  await recipe.getByRole("link", { name: /Leer receta/ }).click();
  await expect(page).toHaveURL(/\/recetas\/demo\/\?item=receta-qa/);
  await expect(page.getByText("2 porciones")).toBeVisible();
  await page.goto("/pe/producto/caviar/");
  await page.getByRole("button", { name: "Añadir a cotización" }).click();
  await page.keyboard.press("Escape");
  await checkout(page, "pe", "cotización");
  await openAdmin(page);
  await page.getByRole("combobox", { name: /^Mercado/ }).selectOption("pe");
  await moduleButton(page, "Cotizaciones").click();
  const quotation = page.getByRole("row").filter({ hasText: "COT-" });
  await expect(quotation).toContainText("Por cotizar");
  await quotation.getByRole("button").click();
  await page.getByLabel("Precio cotizado por unidad").fill("12.30");
  await page
    .getByRole("dialog")
    .getByRole("combobox", { name: /^Estado/ })
    .selectOption("Cotizada");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(quotation).toContainText("Cotizada");
  await page.screenshot({
    path: info.outputPath("admin-cotizaciones.png"),
    fullPage: true,
  });
});
