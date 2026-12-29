import type { Metadata } from "next";
import { ListingForm } from "@/components/ListingForm";
import { getCategories } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Fill in a listing",
  robots: { index: false, follow: false },
};

export default async function AdminManualSubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ scraped?: string }>;
}) {
  const params = await searchParams;
  const categories = await getCategories();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <h1 className="text-3xl font-semibold tracking-tight">
        Fill in the listing
      </h1>
      <p className="mt-3 text-base leading-7 text-muted">
        {params.scraped === "1"
          ? "The details we could read from the website are already in the form. Empty fields were not found, so fill those in and submit."
          : "Enter the listing details. It stays off the homepage until it is approved."}
      </p>
      <div className="mt-8">
        <ListingForm
          mode="create"
          manual
          scraped={params.scraped === "1"}
          categories={categories}
          returnTo="/admin/submit"
        />
      </div>
    </div>
  );
}
