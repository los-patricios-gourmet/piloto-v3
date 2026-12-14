import { notFound } from "next/navigation";
import { assortment, isMarket } from "@/data/commerce";
import { DemoDetailPage, LiveProduct } from "@/features/v3/live-content";
export const dynamicParams = false;
export function generateStaticParams() {
  return (["pe", "cl"] as const).flatMap((country) =>
    [...assortment(country).map(({ id }) => id), "demo"].map((slug) => ({
      country,
      slug,
    })),
  );
}
export default async function Page({
  params,
}: {
  params: Promise<{ country: string; slug: string }>;
}) {
  const { country, slug } = await params;
  if (
    !isMarket(country) ||
    (slug !== "demo" && !assortment(country).some(({ id }) => id === slug))
  )
    notFound();
  if (slug === "demo") return <DemoDetailPage market={country} />;
  return <LiveProduct market={country} slug={slug} />;
}
