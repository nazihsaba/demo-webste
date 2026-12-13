import { SearchPage, searchMetadata } from "@/components/pages/directory-pages";

export const revalidate = 600;
export const metadata = searchMetadata("ar");

export default function Page() {
  return <SearchPage lang="ar" />;
}
