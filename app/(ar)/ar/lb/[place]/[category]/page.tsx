import { CityCategoryPage, cityCategoryMetadata, cityCategoryParams } from "@/components/pages/directory-pages";

/** /lb/beirut/beauty-salons: one category in one city. */
export const revalidate = 600;
export const dynamicParams = true;
export const generateStaticParams = cityCategoryParams;

type Props = { params: Promise<{ place: string; category: string }> };

export async function generateMetadata({ params }: Props) {
  const { place, category } = await params;
  return cityCategoryMetadata("ar", place, category);
}

export default async function Page({ params }: Props) {
  const { place, category } = await params;
  return <CityCategoryPage lang="ar" place={place} category={category} />;
}
