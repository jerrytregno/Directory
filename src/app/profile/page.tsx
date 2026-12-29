import type { Metadata } from "next";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { ProfileDetailsForm } from "@/components/ProfileDetailsForm";
import { requireUser } from "@/lib/auth";
import { withUserFirestore } from "@/lib/request-db";
import { getUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const params = await searchParams;
  const session = await requireUser();
  const profile = await withUserFirestore((db) => getUser(db, session.id));

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-4">
        <ProfileAvatar name={session.name} size={64} />
        <div className="min-w-0">
          <h1 className="text-4xl font-semibold tracking-tight">
            {session.name}
          </h1>
          <p className="mt-1 break-all text-sm text-muted">{session.email}</p>
        </div>
      </div>

      {params.saved === "1" ? (
        <p className="mt-8 text-sm font-medium text-pine">
          Your profile was saved.
        </p>
      ) : null}

      <ProfileDetailsForm
        name={profile?.name || session.name}
        email={profile?.email || session.email}
        website={profile?.website || ""}
        githubUrl={profile?.githubUrl || ""}
        linkedinUrl={profile?.linkedinUrl || ""}
        about={profile?.about || ""}
      />
    </div>
  );
}
