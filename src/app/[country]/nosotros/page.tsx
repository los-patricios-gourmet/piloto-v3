import { notFound } from "next/navigation";
import { isMarket, marketNames } from "@/data/commerce";
import { Causes, Contact } from "@/features/v3/navigation";
export const metadata = { title: "Nuestra historia" };
export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  return (
    <main>
      <section className="story-panel band">
        <p className="kicker">Nuestra historia</p>
        <h1>
          Una familia.
          <br />
          Dos países.
          <br />
          <em>El mismo amor por la buena mesa.</em>
        </h1>
        <p>
          Los Patricios Gourmet conecta ingredientes y personas en Chile y Perú.
          Una historia familiar que se vive en la cocina y se comparte en cada
          mesa.
        </p>
      </section>
      <Causes market={country} />
      <section className="band" id="contacto">
        <h2>Contacto · {marketNames[country]}</h2>
        <p>
          Ana Begoña Lastra Vega · Gerenta general
          <br />
          Andina Gourmet SpA | Los Patricios Gourmet
        </p>
        <Contact market={country} />
      </section>
    </main>
  );
}
