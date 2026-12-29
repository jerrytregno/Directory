import { articleAdminUnlocked } from "@/lib/actions/article-admin";
import { ArticlePasswordForm } from "@/components/admin/ArticlePasswordForm";

export default async function ArticleAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const unlocked = await articleAdminUnlocked();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 text-ink sm:px-6">
      {unlocked ? children : <ArticlePasswordForm />}
    </div>
  );
}
