import Link from "@/components/route-motion";
import { assortment, marketNames, priceText, recipes } from "@/data/commerce";
export default function Page() {
  return (
    <main id="contenido" className="band">
      <Link href="/">← Volver a la tienda</Link>
      <h1>Administración</h1>
      <p>Vista de demostración de los datos comerciales locales.</p>
      {(["pe", "cl"] as const).map((market) => (
        <section key={market}>
          <h2>{marketNames[market]}</h2>
          <p>
            {assortment(market).length} productos · {recipes(market).length}{" "}
            recetas
          </p>
          <div
            className="table-scroll"
            role="region"
            aria-label={`Tabla de productos de ${marketNames[market]}`}
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Presentación e importe</th>
                  <th>Disponibilidad</th>
                  <th>Fotografía de referencia</th>
                </tr>
              </thead>
              <tbody>
                {assortment(market).map((item) => (
                  <tr key={item.id}>
                    <th scope="row">{item.title}</th>
                    <td>{item.category}</td>
                    <td>
                      <ul>
                        {item.offers.map((offer) => (
                          <li key={offer.id}>
                            {offer.label} · {priceText(market, offer.price)}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td>{item.availability ?? "Por confirmar"}</td>
                    <td>{item.img}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul>
            {recipes(market).map((recipe) => (
              <li key={recipe.id}>
                <Link href={`/${market}/recetas/${recipe.id}`}>
                  {recipe.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
