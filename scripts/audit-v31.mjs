import { chromium } from "playwright";
import fs from "node:fs/promises";
import path from "node:path";

const root = process.argv[2] ?? "out";
const evidence = process.argv[3] ?? "../v31-evidence";
const base = process.env.AUDIT_URL ?? "http://127.0.0.1:4173";
const files = await fs.readdir(root, { recursive: true });
const routes = files
  .filter((file) => file.endsWith("index.html"))
  .map(
    (file) =>
      "/" +
      file
        .split(path.sep)
        .join("/")
        .replace(/index\.html$/, ""),
  );
const keyRoutes =
  /^\/$|^\/(pe|cl)\/(?:catalogo\/|asesor-gourmet\/|carrito\/|checkout\/|nosotros\/|recetas\/|recetas\/(trufa-pasta|magret-frutos)\/|producto\/(caviar|foie)\/)?$|^\/admin-demo\/$/;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ reducedMotion: "reduce" });
const problems = [];
const desktop = new Set();
const timings = [];
let visits = 0;
let slidesVisited = 0;
await fs.mkdir(path.join(evidence, "after"), { recursive: true });
page.on("pageerror", (error) =>
  problems.push({ url: page.url(), error: String(error) }),
);
page.on("console", (message) => {
  if (
    message.type() === "error" &&
    /Hydrat|minified React/i.test(message.text())
  )
    problems.push({ url: page.url(), error: message.text() });
});
try {
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 920 });
    for (const route of routes) {
      const res = await page.goto(base + route, { waitUntil: "load" });
      visits++;
      const info = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        broken: [...document.images]
          .filter((img) => img.complete && !img.naturalWidth)
          .map((img) => img.src),
        heading: document.querySelector("h1")?.textContent?.trim(),
      }));
      if (
        res.status() !== 200 ||
        info.overflow > 1 ||
        info.broken.length ||
        !info.heading
      )
        problems.push({ width, route, status: res.status(), ...info });
      if (width === 390 || width === 1440) {
        if (keyRoutes.test(route)) {
          if (width === 1440) desktop.add(route);
          await page.screenshot({
            path: path.join(
              evidence,
              "after",
              width +
                "-" +
                (route.replaceAll("/", "-").slice(1, -1) || "inicio") +
                ".jpg",
            ),
            type: "jpeg",
            quality: 72,
            fullPage: true,
          });
        }
      }
    }
  }
  for (const market of ["pe", "cl"]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + "/" + market + "/");
    const region = page.getByRole("region", { name: "Productos destacados" });
    const count = Number(
      (await region.getByText(/^\d+ \/ \d+$/).innerText()).split(" / ")[1],
    );
    for (let i = 0; i < count; i++) {
      const frame = region.locator(".hero-frame").last();
      await frame.locator("img").evaluate((img) => img.decode());
      if (await frame.locator(".photo-placeholder").count())
        problems.push({ market, slide: i });
      slidesVisited++;
      if (i < count - 1) {
        await region.getByRole("button", { name: "Foto siguiente" }).click();
        await region
          .getByText(i + 2 + " / " + count, { exact: true })
          .waitFor();
      }
    }
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const market of ["pe", "cl"]) {
    await page.goto(base + "/" + market + "/");
    for (const [chapter, target] of [
      ["collection", ".item-photo"],
      ["planner", ".planner-result"],
      ["recipe", ".recipe-cover"],
      ["story", "h2 span"],
    ]) {
      const section = page.locator('[data-chapter="' + chapter + '"]');
      await section.scrollIntoViewIfNeeded();
      await page.waitForFunction(
        (kind) =>
          document
            .querySelector('[data-chapter="' + kind + '"]')
            ?.hasAttribute("data-entered"),
        chapter,
      );
      timings.push(
        await section
          .locator(target)
          .first()
          .evaluate((node) => {
            const s = getComputedStyle(node),
              a = node.getAnimations()[0];
            return {
              name: s.animationName,
              duration: s.animationDuration,
              frame: a?.currentTime ?? null,
              clipPath: s.clipPath,
              translate: s.translate,
            };
          }),
      );
      await page.screenshot({
        path: path.join(
          evidence,
          "after",
          market + "-motion-" + chapter + ".jpg",
        ),
        type: "jpeg",
        quality: 72,
      });
      await page.waitForTimeout(820);
      await page.screenshot({
        path: path.join(
          evidence,
          "after",
          market + "-motion-" + chapter + "-end.jpg",
        ),
        type: "jpeg",
        quality: 72,
      });
    }
  }
} finally {
  await browser.close();
  await fs.writeFile(
    path.join(evidence, "report.json"),
    JSON.stringify(
      {
        visits,
        routes: routes.length,
        slidesVisited,
        captureRoutes: desktop.size,
        timings,
        problems,
        privateExport: files.filter((file) =>
          /client-local|client-references/i.test(file),
        ),
      },
      null,
      2,
    ),
  );
}
if (
  problems.length ||
  files.some((file) => /client-local|client-references/i.test(file))
)
  process.exitCode = 1;
