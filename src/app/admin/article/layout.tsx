import { articleAdminUnlocked } from "@/lib/actions/article-admin";
import { ArticlePasswordForm } from "@/components/admin/ArticlePasswordForm";

export default async function ArticleAdminLayout({ children }: { children: React.ReactNode }) {
  const unlocked = await articleAdminUnlocked();
  return (
    <div className="w-full bg-[#f7f6f3] px-4 py-8 text-[#161616] sm:px-6 lg:px-8">
      {unlocked ? children : <ArticlePasswordForm />}
    </div>
  );
}
