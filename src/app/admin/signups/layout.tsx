import { SignupsPasswordForm } from "@/components/admin/SignupsPasswordForm";
import { signupsAdminUnlocked } from "@/lib/actions/signups-admin";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SignupsLayout({ children }: { children: React.ReactNode }) {
  const unlocked = await signupsAdminUnlocked();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 text-ink sm:px-6">
      {unlocked ? children : <SignupsPasswordForm />}
    </div>
  );
}
