import Link from "@/components/route-motion";
import { photo, logoAsset } from "@/components/photograph";
import { Visual } from "@/components/visual";
export default function Entry() {
  return (
    <main id="contenido" className="arrival">
      <div className="arrival-copy">
        <img
          src={logoAsset()}
          alt="Los Patricios Gourmet"
          width="190"
          height="66"
        />
        <h1>
          <span>Una buena mesa.</span>
          <em>Dos maneras de llegar.</em>
        </h1>
        <p>
          Elige tu país para descubrir la colección y preparar tu próxima
          ocasión.
        </p>
        <div className="market-links">
          <Link href="/pe">
            Perú <span aria-hidden="true">→</span>
          </Link>
          <Link href="/cl">
            Chile <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <div className="arrival-media">
        <Visual
          image={photo("caviar-lata")}
          alt="Caviar servido en lata"
          eager
        />
      </div>
    </main>
  );
}
