import { notFound } from "next/navigation";
import { assortment, isMarket } from "@/data/commerce";
import { photo } from "@/components/photograph";
import { Catalogue } from "@/features/v3/shop";
export const metadata = { title: "Catálogo" };
export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  return (
    <Catalogue
      market={country}
      cards={assortment(country).map((item) => ({
        item,
        image: photo(item.img),
      }))}
    />
  );
}
