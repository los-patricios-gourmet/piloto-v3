import { notFound } from "next/navigation";
import { isMarket } from "@/data/commerce";
import { CartPage } from "@/features/v3/booking";
export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  return <CartPage market={country} />;
}
