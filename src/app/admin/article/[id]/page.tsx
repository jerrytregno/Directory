import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { getStoredArticle } from "@/lib/article-store";

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const article = await getStoredArticle(id);
  if (!article) notFound();
  return <ArticleEditor article={article} error={error} />;
}
