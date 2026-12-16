import { redirect } from "next/navigation";

// Old page: now merged into a new page.
export default function Page() {
  redirect("/coach");
}
