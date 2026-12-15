import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import sharp from "sharp";

const source =
  process.argv[2] ?? "../client-references/extracted/Los_Patricios_Gourmet_Web";
function readBindings(file, names) {
  const doc = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(source, file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  function value(node) {
    if (ts.isStringLiteral(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(value);
    if (ts.isObjectLiteralExpression(node))
      return Object.fromEntries(
        node.properties.map((property) => {
          if (
            !ts.isPropertyAssignment(property) ||
            !(
              ts.isStringLiteral(property.name) ||
              ts.isIdentifier(property.name)
            )
          )
            throw new Error("Propiedad no literal");
          return [property.name.text, value(property.initializer)];
        }),
      );
    throw new Error("Expresión no literal");
  }
  return Object.fromEntries(
    doc.statements.flatMap((statement) =>
      ts.isVariableStatement(statement)
        ? statement.declarationList.declarations
            .filter((item) => names.includes(item.name.getText(doc)))
            .map((item) => [item.name.getText(doc), value(item.initializer)])
        : [],
    ),
  );
}

if (process.argv.includes("--data")) {
  const bindings = {
    ...readBindings("app.js", [
      "products",
      "catalogOrder",
      "chileRetailOffers",
      "carouselIds",
      "carouselVisuals",
      "contactNumbers",
    ]),
    ...readBindings("advisor.js", ["gourmetGuides", "causeOptions"]),
    ...readBindings("recipes.js", ["recipeLibrary"]),
  };
  fs.writeFileSync(
    "src/data/client-content.json",
    JSON.stringify(bindings, null, 2) + "\n",
  );
}

const destination = "../client-references/optimized-v31-local";
fs.mkdirSync(destination, { recursive: true });
for (const file of fs.readdirSync(path.join(source, "assets"))) {
  if (!/\.(jpg|png|webp)$/i.test(file)) continue;
  const image = sharp(path.join(source, "assets", file)).rotate();
  const stem = path.parse(file).name;
  await image
    .resize({
      width: 1500,
      height: 1700,
      withoutEnlargement: true,
      fit: "inside",
    })
    .webp({ quality: 82 })
    .toFile(path.join(destination, `${stem}.webp`));
  if (!stem.startsWith("logo-"))
    await sharp(path.join(source, "assets", file))
      .rotate()
      .resize({ width: 640, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(destination, `${stem}-sm.webp`));
}
