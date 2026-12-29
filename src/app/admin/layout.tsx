import { headers } from "next/headers";
import { AdminGate } from "@/components/AdminGate";
import { getSession } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  if (
    pathname.startsWith("/admin/article") ||
    pathname.startsWith("/admin/signups")
  )
    return children;

  const session = await getSession();
  const unlocked = session?.role === "admin";

  if (!unlocked) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <AdminGate />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      {children}
    </div>
  );
}
