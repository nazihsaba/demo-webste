import { HomePage, homeMetadata } from "@/components/pages/directory-pages";

export const revalidate = 600;
export const metadata = homeMetadata("en");

export default function Page() {
  return <HomePage lang="en" />;
}
