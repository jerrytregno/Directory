import { SignupsPasswordForm } from "@/components/admin/SignupsPasswordForm";
import { signupsAdminUnlocked } from "@/lib/actions/signups-admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function SignupsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let unlocked = false;
  try {
    unlocked = await signupsAdminUnlocked();
  } catch {
    unlocked = false;
  }
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 text-ink sm:px-6">
      {unlocked ? children : <SignupsPasswordForm />}
    </div>
  );
}
