import { redirect } from "next/navigation";

/** There is no public home page: the list of businesses lives in /admin. */
export default function Page() {
  redirect("/admin");
}
