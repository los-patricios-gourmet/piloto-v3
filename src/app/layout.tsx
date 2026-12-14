import type { Metadata } from "next";
import { logoAsset } from "@/components/photograph";
import { DemoProvider } from "@/features/demo-store";
import { BasketProvider } from "@/features/v3/basket";
import { RouteMotion } from "@/components/route-motion";
import { Opening } from "@/features/v3/entrance";
import "./v3.css";
import "./v31.css";
import "./v32.css";
export const metadata: Metadata = {
  title: {
    default: "Los Patricios Gourmet",
    template: "%s | Los Patricios Gourmet",
  },
  description:
    "Caviar Uraqi, foie gras y especialidades gourmet para Perú y Chile.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <a href="#contenido" className="skip">
          Saltar al contenido
        </a>
        <DemoProvider>
          <BasketProvider>
            <Opening logo={logoAsset()} />
            <RouteMotion>{children}</RouteMotion>
          </BasketProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
