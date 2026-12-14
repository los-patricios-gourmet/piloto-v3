import { notFound } from "next/navigation";
import { isMarket } from "@/data/commerce";
import { LiveRecipes } from "@/features/v3/live-content";
export const metadata = { title: "Recetas" };
export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  return <LiveRecipes market={country} />;
}
