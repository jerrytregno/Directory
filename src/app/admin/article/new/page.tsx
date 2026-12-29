import { ArticleEditor } from "@/components/admin/ArticleEditor";

export default async function NewArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return <ArticleEditor error={error} />;
}
