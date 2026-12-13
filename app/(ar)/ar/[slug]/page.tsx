import { BusinessPage, businessMetadata, businessParams, businessViewport } from "@/components/pages/business-page";

/**
 * One business. Pages known at build time are made in advance; anything
 * added later is made on its first visit, then refreshed at most every
 * 10 minutes.
 */
export const revalidate = 600;
export const dynamicParams = true;
export const generateStaticParams = businessParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return businessMetadata("ar", (await params).slug);
}

export async function generateViewport({ params }: Props) {
  return businessViewport((await params).slug);
}

export default async function Page({ params }: Props) {
  return <BusinessPage lang="ar" slug={(await params).slug} />;
}
