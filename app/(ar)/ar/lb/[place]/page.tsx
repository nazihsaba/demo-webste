import { PlacePage, placeMetadata, placeParams } from "@/components/pages/directory-pages";

/** /lb/beauty-salons (a category across Lebanon) or /lb/beirut (one city). */
export const revalidate = 600;
export const dynamicParams = true;
export const generateStaticParams = placeParams;

type Props = { params: Promise<{ place: string }> };

export async function generateMetadata({ params }: Props) {
  return placeMetadata("ar", (await params).place);
}

export default async function Page({ params }: Props) {
  return <PlacePage lang="ar" place={(await params).place} />;
}
