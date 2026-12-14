import { notFound } from "next/navigation";
import { isMarket } from "@/data/commerce";
import { LiveHome } from "@/features/v3/live-content";

export default async function Page({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  if (!isMarket(country)) notFound();
  return <LiveHome market={country} />;
}
