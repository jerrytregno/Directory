import type { Metadata } from "next";
import { ListingForm } from "@/components/ListingForm";
import { SubmittedDialog } from "@/components/SubmittedDialog";
import { getCategories } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Submit a website",
  robots: { index: false, follow: false },
};

export default async function AdminSubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  const [categories, params] = await Promise.all([
    getCategories(),
    searchParams,
  ]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight">
        Submit a website
      </h1>
      <p className="mt-3 text-base leading-7 text-muted">
        Paste a website. It stays off the homepage until it is approved. After
        approval, it appears at the top of this week’s launches.
      </p>
      {params.submitted ? <SubmittedDialog /> : null}
      <div className="mt-8">
        <ListingForm
          mode="create"
          categories={categories}
          returnTo="/admin/submit"
        />
      </div>
    </div>
  );
}
