import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { readAnalytics, readMessages, readStore } from "@/lib/cms";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session.authenticated || !session.email) {
    redirect("/admin/login");
  }

  const [store, messages, analytics] = await Promise.all([
    readStore(),
    readMessages(),
    readAnalytics(),
  ]);

  return (
    <AdminDashboard
      initialStore={store}
      initialMessages={messages}
      initialAnalytics={analytics}
      adminEmail={session.email}
      mustChangeDefaultPassword={Boolean(session.mustChangeDefaultPassword)}
    />
  );
}
