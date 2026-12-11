import { notFound } from "next/navigation";
import { assortment, guideFor, isMarket } from "@/data/commerce";
import { Advisor } from "@/features/v3/booking";
export const metadata = { title: "Asesor gourmet" };
export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  return (
    <Advisor
      market={country}
      items={assortment(country).filter((item) => guideFor(item.id))}
    />
  );
}
