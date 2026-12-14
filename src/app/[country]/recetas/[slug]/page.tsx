import { notFound } from "next/navigation";
import { recipes, isMarket } from "@/data/commerce";
import { DemoDetailPage, LiveRecipe } from "@/features/v3/live-content";
export const dynamicParams = false;
export function generateStaticParams() {
  return (["pe", "cl"] as const).flatMap((country) =>
    [...recipes(country).map(({ id }) => id), "demo"].map((slug) => ({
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
    (slug !== "demo" && !recipes(country).some(({ id }) => id === slug))
  )
    notFound();
  if (slug === "demo") return <DemoDetailPage market={country} recipe />;
  return <LiveRecipe market={country} slug={slug} />;
}
