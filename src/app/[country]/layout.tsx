import { notFound } from "next/navigation";
import { isMarket } from "@/data/commerce";
import { logoAsset } from "@/components/photograph";
import { Navigation, Footer } from "@/features/v3/navigation";
export function generateStaticParams() {
  return [{ country: "pe" }, { country: "cl" }];
}
export const dynamicParams = false;
export default async function MarketLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  const logo = logoAsset();
  return (
    <>
      <Navigation market={country} logo={logo} />
      <div id="contenido">{children}</div>
      <Footer market={country} logo={logo} />
    </>
  );
}
