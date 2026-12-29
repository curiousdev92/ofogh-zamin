import { requireSession } from "@/lib/cms/auth";
import { redirect } from "next/navigation";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await requireSession())) redirect("/admin/login");
  return <>{children}</>;
}
