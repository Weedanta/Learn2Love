import { getUser } from "@/lib/auth";
import AdminSidebar from "./sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();

  // If user is not authenticated or accessing login page, render child directly
  if (!user) {
    return <>{children}</>;
  }

  return <AdminSidebar userEmail={user.email ?? ""}>{children}</AdminSidebar>;
}
