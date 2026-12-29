"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminUpdateListing } from "@/lib/actions/admin";
import { createListing, updateOwnListing } from "@/lib/actions/listings";
import { SCRAPE_DRAFT_KEY, type ScrapeDraft } from "@/components/ScrapeReview";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Field } from "@/components/Field";
import { ListingLogo } from "@/components/ListingLogo";
import { Notice } from "@/components/Notice";
import {
  collectFormProblems,
  countWords,
  descriptionWordProblem,
  SubmissionAlert,
  taglineProblem,
  withLiveDescriptionErrors,
} from "@/components/SubmissionAlert";
import { errorText, isNavigationError } from "@/lib/navigation-error";
import { INDUSTRIES } from "@/lib/constants";
import {
  buttonClass,
  buttonSecondaryClass,
  inputClass,
  submissionPanelClass,
} from "@/lib/styles";
import { initialActionState, type ActionState } from "@/lib/types";

export type ListingFormValues = {
  id: string;
  name: string;
  websiteUrl: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  features: string;
  products: string;
  benefits: string;
  region: string;
  pricingDetails: string;
  industry: string;
  tags: string;
  gallery: string[];
  categoryId: string;
  businessType: string;
  pricingModel: string;
  contactEmail: string;
  twitterUrl: string;
  linkedinUrl: string;
  productHuntUrl: string;
  githubUrl?: string;
  demoVideoUrl?: string;
  logoUrl: string | null;
  status: string;
  featured: boolean;
  verified?: boolean;
  rejectionNote: string;
  categoryLabel?: string;
};

export function ListingForm({
  mode,
  categories,
  listing,
  manual = false,
  scraped = false,
  returnTo,
}: {
  mode: "create" | "owner" | "admin";
  categories: { id: string; name: string }[];
  listing?: ListingFormValues;
  manual?: boolean;
  scraped?: boolean;
  returnTo?: string;
}) {
  if (mode === "create" && !manual) {
    return <CreateListingForm returnTo={returnTo} />;
  }

  if (mode === "create" && manual && scraped) {
    return <ScrapedManualForm categories={categories} returnTo={returnTo} />;
  }

  return (
    <ListingFields
      mode={mode}
      categories={categories}
      listing={listing}
      returnTo={returnTo}
    />
  );
}

function ListingFields({
  mode,
  categories,
  listing,
  returnTo,
}: {
  mode: "create" | "owner" | "admin";
  categories: { id: string; name: string }[];
  listing?: ListingFormValues;
  returnTo?: string;
}) {
  const action =
    mode === "create"
      ? createListing
      : mode === "admin"
        ? adminUpdateListing
        : updateOwnListing;
  const [state, formAction, pending] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      try {
        return await action(previous, formData);
      } catch (error) {
        if (isNavigationError(error)) throw error;
        return { error: errorText(error, "Submission failed.") };
      }
    },
    initialActionState,
  );
  const [preview, setPreview] = useState<string | null>(
    listing?.logoUrl ?? null,
  );
  const [remoteLogo, setRemoteLogo] = useState(listing?.logoUrl ?? "");
  const [fetchingLogo, setFetchingLogo] = useState(false);
  const [logoStatus, setLogoStatus] = useState("");
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [alertTitle, setAlertTitle] = useState("Submission failed.");
  const [confirming, setConfirming] = useState(false);
  const [descriptionText, setDescriptionText] = useState({
    shortDescription: listing?.shortDescription || "",
    fullDescription: listing?.fullDescription || "",
  });
  const [taglineText, setTaglineText] = useState(listing?.tagline || "");
  const [logoFileChosen, setLogoFileChosen] = useState(false);
  const logoFileRef = useRef<File | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const baseErrors =
    Object.keys(clientErrors).length > 0
      ? clientErrors
      : (state.fieldErrors ?? {});
  const liveErrors = withLiveDescriptionErrors(baseErrors, {
    ...descriptionText,
    tagline: taglineText,
  });
  const errors =
    logoFileChosen &&
    liveErrors.logo &&
    /could not fetch a logo|did not return a page/i.test(liveErrors.logo)
      ? Object.fromEntries(
          Object.entries(liveErrors).filter(([key]) => key !== "logo"),
        )
      : liveErrors;
  const summaryError =
    Object.keys(clientErrors).length > 0 ? undefined : state.error;
  const categoryName =
    categories.find((category) => category.id === listing?.categoryId)?.name ||
    listing?.categoryLabel ||
    "";

  useEffect(() => {
    if (Object.keys(clientErrors).length === 0) return;
    document
      .getElementById("submission-error")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [clientErrors]);

  useEffect(() => {
    if (!state.error && !state.fieldErrors) return;
    setAlertTitle("Submission failed.");
    setLogoFileChosen(false);
    setClientErrors((current) =>
      Object.keys(current).length > 0 ? {} : current,
    );
    document
      .getElementById("submission-error")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state]);

  async function fetchLogoFromWebsite() {
    const input =
      formRef.current?.querySelector<HTMLInputElement>("#websiteUrl");
    const address = websiteAddress(input?.value || "");
    let hostname = "";
    try {
      hostname = new URL(address).hostname;
    } catch {
      hostname = "";
    }
    if (!hostname || !hostname.includes(".")) {
      setLogoStatus("");
      setAlertTitle("Could not fetch the logo.");
      setClientErrors({
        websiteUrl: "Enter a website URL so we can fetch the logo.",
      });
      return;
    }
    setFetchingLogo(true);
    setLogoStatus("");
    try {
      const response = await fetch("/api/logo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: address }),
      });
      const data = (await response.json().catch(() => null)) as {
        logoUrl?: string;
        error?: string;
      } | null;
      if (!response.ok || !data?.logoUrl) {
        setLogoStatus(
          "Could not fetch a logo from the website. You can upload one, or submit with the logo already on the form.",
        );
        return;
      }
      setRemoteLogo(data.logoUrl);
      setPreview(data.logoUrl);
      setClientErrors((current) => {
        if (!current.logo) return current;
        const next = { ...current };
        delete next.logo;
        return next;
      });
      setLogoStatus(
        "Logo fetched from the website URL. You can still upload a different image.",
      );
    } catch {
      setLogoStatus(
        "Could not fetch a logo from the website. You can upload one, or submit with the logo already on the form.",
      );
    } finally {
      setFetchingLogo(false);
    }
  }

  function restoreLogoFile(form: HTMLFormElement) {
    const chosen = logoFileRef.current;
    const input = form.querySelector<HTMLInputElement>("#logo");
    if (!chosen || !input || (input.files && input.files.length > 0)) return;
    const transfer = new DataTransfer();
    transfer.items.add(chosen);
    input.files = transfer.files;
  }

  function submitListing() {
    const form = formRef.current;
    if (!form) return;
    restoreLogoFile(form);
    const problems = collectFormProblems(form);
    if (Object.keys(problems).length > 0) {
      setAlertTitle("Submission failed.");
      setClientErrors(problems);
      return;
    }
    setClientErrors({});
    if (mode === "create") setConfirming(true);
    else form.requestSubmit();
  }

  const logoHint =
    mode === "create"
      ? remoteLogo
        ? "PNG, JPG, WEBP, or GIF up to 2MB. Leave this blank to keep the current logo, upload a new one, or fetch a logo from the website URL."
        : "Upload a PNG, JPG, WEBP, or GIF up to 2MB, or leave this blank and we will fetch the logo from the website URL."
      : listing?.logoUrl
        ? "PNG, JPG, WEBP, or GIF up to 2MB. Leave this blank to keep the current logo."
        : "Upload a PNG, JPG, WEBP, or GIF up to 2MB.";

  return (
    <form
      ref={formRef}
      action={formAction}
      encType="multipart/form-data"
      className={submissionPanelClass}
      spellCheck={false}
      autoCorrect="off"
      autoCapitalize="off"
      data-gramm="false"
    >
      {listing?.id ? (
        <input type="hidden" name="id" value={listing.id} />
      ) : null}
      {returnTo ? (
        <input type="hidden" name="returnTo" value={returnTo} />
      ) : null}
      {mode === "create" ? (
        <input type="hidden" name="scrapedLogoUrl" value={remoteLogo} />
      ) : null}
      {mode !== "admin" ? (
        <input type="hidden" name="industry" value={listing?.industry ?? ""} />
      ) : null}
      <SubmissionAlert
        title={alertTitle}
        error={summaryError}
        fieldErrors={errors}
      />
      {mode === "owner" ? (
        <Notice tone="info">
          Saving sends this listing back to pending. It stays off the public
          directory until an admin approves it again.
        </Notice>
      ) : null}
      {mode === "create" ? (
        <Notice tone="info">
          {listing
            ? "We filled in what we could read from the website. Empty fields were not found, so add those yourself, then submit. Submission is free and stays pending until an admin approves it."
            : "Submission is free. Your listing stays pending until an admin approves it."}
        </Notice>
      ) : null}

      <div className="grid gap-5">
        <Field
          label="Business / product name"
          htmlFor="name"
          error={errors.name}
        >
          <input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            defaultValue={listing?.name}
            className={inputClass}
          />
        </Field>
        <Field
          label="Website URL"
          htmlFor="websiteUrl"
          error={errors.websiteUrl}
          hint="The domain is used to block duplicate submissions."
        >
          <input
            id="websiteUrl"
            name="websiteUrl"
            type="url"
            required
            defaultValue={shownUrl(listing?.websiteUrl)}
            placeholder="https://"
            className={inputClass}
          />
        </Field>
        <Field label="Category" htmlFor="categoryId" error={errors.categoryId}>
          <input
            id="categoryId"
            name="categoryId"
            required
            minLength={2}
            maxLength={80}
            defaultValue={categoryName}
            className={inputClass}
          />
        </Field>
        <Field
          label="Business type"
          htmlFor="businessType"
          error={errors.businessType}
        >
          <input
            id="businessType"
            name="businessType"
            required
            minLength={2}
            maxLength={40}
            defaultValue={listing?.businessType ?? ""}
            className={inputClass}
          />
        </Field>
        <Field
          label="Region (optional)"
          htmlFor="region"
          error={errors.region}
          hint="Where the business is based, or the places it serves. Leave this blank if it does not apply."
        >
          <input
            id="region"
            name="region"
            maxLength={80}
            defaultValue={listing?.region ?? ""}
            className={inputClass}
          />
        </Field>
        {mode === "admin" ? (
          <>
            <Field
              label="Industry"
              htmlFor="industry"
              error={errors.industry}
              hint="Optional. Kept for a later subcategory layer."
            >
              <select
                id="industry"
                name="industry"
                defaultValue={listing?.industry ?? ""}
                className={inputClass}
              >
                <option value="">Not set</option>
                {INDUSTRIES.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
            </Field>
          </>
        ) : null}
        <Field
          label="Contact email"
          htmlFor="contactEmail"
          error={errors.contactEmail}
          hint="Optional. Shown on the public listing so people can reach you."
        >
          <input
            id="contactEmail"
            name="contactEmail"
            type="email"
            defaultValue={listing?.contactEmail}
            className={inputClass}
          />
        </Field>
      </div>

      <TaglineField
        defaultValue={listing?.tagline || ""}
        error={errors.tagline}
        onValueChange={setTaglineText}
      />
      <ShortDescriptionField
        defaultValue={listing?.shortDescription || ""}
        error={errors.shortDescription}
        onValueChange={(shortDescription) =>
          setDescriptionText((current) => ({ ...current, shortDescription }))
        }
      />
      <FullDescriptionField
        defaultValue={listing?.fullDescription || ""}
        error={errors.fullDescription}
        onValueChange={(fullDescription) =>
          setDescriptionText((current) => ({ ...current, fullDescription }))
        }
      />
      <Field
        label="Products or services"
        htmlFor="products"
        error={errors.products}
        hint="Put one product or service on each line."
      >
        <textarea
          id="products"
          name="products"
          required
          minLength={2}
          maxLength={2000}
          rows={4}
          defaultValue={listing?.products}
          className={inputClass}
        />
      </Field>
      <Field
        label="Features"
        htmlFor="features"
        error={errors.features}
        hint="Put one feature on each line."
      >
        <textarea
          id="features"
          name="features"
          required
          minLength={2}
          maxLength={2000}
          rows={4}
          defaultValue={listing?.features}
          className={inputClass}
        />
      </Field>
      <Field
        label="Benefits (optional)"
        htmlFor="benefits"
        error={errors.benefits}
        hint="Put one benefit on each line. Leave this blank if you don't have any."
      >
        <textarea
          id="benefits"
          name="benefits"
          maxLength={2000}
          rows={4}
          defaultValue={listing?.benefits}
          className={inputClass}
        />
      </Field>
      <Field
        label="Tags"
        htmlFor="tags"
        error={errors.tags}
        hint="Separate keywords with commas."
      >
        <input
          id="tags"
          name="tags"
          required
          minLength={2}
          maxLength={200}
          defaultValue={listing?.tags}
          className={inputClass}
        />
      </Field>

      <div className="grid gap-5">
        <Field
          label="Twitter / X URL"
          htmlFor="twitterUrl"
          error={errors.twitterUrl}
        >
          <input
            id="twitterUrl"
            name="twitterUrl"
            type="url"
            defaultValue={shownUrl(listing?.twitterUrl)}
            placeholder="https://"
            className={inputClass}
          />
        </Field>
        <Field
          label="LinkedIn URL"
          htmlFor="linkedinUrl"
          error={errors.linkedinUrl}
        >
          <input
            id="linkedinUrl"
            name="linkedinUrl"
            type="url"
            defaultValue={shownUrl(listing?.linkedinUrl)}
            placeholder="https://"
            className={inputClass}
          />
        </Field>
        <Field
          label="Product Hunt URL (optional)"
          htmlFor="productHuntUrl"
          error={errors.productHuntUrl}
          hint="Leave this blank if the product is not on Product Hunt."
        >
          <input
            id="productHuntUrl"
            name="productHuntUrl"
            type="url"
            defaultValue={shownUrl(listing?.productHuntUrl)}
            placeholder="https://"
            className={inputClass}
          />
        </Field>
        <Field
          label="GitHub repo URL"
          htmlFor="githubUrl"
          error={errors.githubUrl}
        >
          <input
            id="githubUrl"
            name="githubUrl"
            type="url"
            defaultValue={shownUrl(listing?.githubUrl)}
            placeholder="https://"
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Business logo"
        htmlFor="logo"
        error={errors.logo}
        hint={logoHint}
      >
        <div className="flex flex-wrap items-center gap-4">
          {preview ? (
            <ListingLogo
              name={listing?.name || "Listing"}
              logoUrl={preview}
              size="lg"
            />
          ) : null}
          <input
            id="logo"
            name="logo"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="text-sm text-muted file:mr-3 file:rounded-md file:border-0 file:bg-sand file:px-4 file:py-2 file:text-sm file:font-semibold file:text-pine"
            onChange={(event) => {
              const file = event.target.files?.[0];
              logoFileRef.current = file ?? null;
              setPreview(
                file
                  ? URL.createObjectURL(file)
                  : remoteLogo || listing?.logoUrl || null,
              );
              if (!file) {
                setLogoFileChosen(false);
                return;
              }
              setLogoFileChosen(true);
              setLogoStatus("This file will be used as the logo.");
              setClientErrors((current) => {
                const source =
                  Object.keys(current).length > 0
                    ? current
                    : { ...(state.fieldErrors ?? {}) };
                if (
                  !source.logo ||
                  !/could not fetch a logo|did not return a page/i.test(
                    source.logo,
                  )
                )
                  return current;
                const next = { ...source };
                delete next.logo;
                return next;
              });
            }}
          />
        </div>
        {mode === "create" ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={buttonSecondaryClass}
              disabled={fetchingLogo || pending}
              onClick={fetchLogoFromWebsite}
            >
              {fetchingLogo ? "Fetching logo..." : "Fetch from website"}
            </button>
            {logoStatus ? (
              <p className="text-sm text-pine">{logoStatus}</p>
            ) : null}
          </div>
        ) : null}
        {listing?.logoUrl ? (
          <label className="mt-3 flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              name="removeLogo"
              className="h-4 w-4 accent-pine"
            />
            Remove current logo
          </label>
        ) : null}
      </Field>
      <Field
        label="Screenshots"
        htmlFor="gallery"
        error={errors.gallery}
        hint="Optional. Up to 4 images, 2MB each."
      >
        {listing?.gallery?.length ? (
          <div className="mb-3 grid grid-cols-2 gap-2">
            {listing.gallery.map((src) => (
              <img
                key={src}
                src={src}
                alt=""
                className="h-24 w-full rounded-md border border-line object-cover"
              />
            ))}
          </div>
        ) : null}
        <input
          id="gallery"
          name="gallery"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="text-sm text-muted"
        />
        {listing?.gallery?.length ? (
          <label className="mt-3 flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              name="removeGallery"
              className="h-4 w-4 accent-pine"
            />
            Remove current screenshots
          </label>
        ) : null}
      </Field>
      <Field
        label="Demo video (optional)"
        htmlFor="demoVideoUrl"
        error={errors.demoVideoUrl}
        hint="YouTube, Vimeo, or a direct link to the video. Leave this blank if you don't have one."
      >
        <input
          id="demoVideoUrl"
          name="demoVideoUrl"
          type="url"
          defaultValue={shownUrl(listing?.demoVideoUrl)}
          placeholder="https://"
          className={inputClass}
        />
      </Field>

      {mode === "admin" && listing ? (
        <div className="grid gap-5 border-t border-line pt-6">
          <Field label="Status" htmlFor="status">
            <select
              id="status"
              name="status"
              defaultValue={listing.status}
              className={inputClass}
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </Field>
          <Field
            label="Rejection note"
            htmlFor="rejectionNote"
            hint="Shown to the submitter when the status is rejected."
          >
            <input
              id="rejectionNote"
              name="rejectionNote"
              defaultValue={listing.rejectionNote}
              className={inputClass}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={listing.featured}
              className="h-4 w-4 accent-pine"
            />
            Feature on the homepage. Only approved listings stay featured.
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              name="verified"
              defaultChecked={listing.verified}
              className="h-4 w-4 accent-pine"
            />
            Show a verified badge.
          </label>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {mode === "create" ? (
          <Link href={returnTo || "/submit"} className={buttonSecondaryClass}>
            Back
          </Link>
        ) : null}
        <button
          type="button"
          className={buttonClass}
          disabled={pending || fetchingLogo}
          onClick={submitListing}
        >
          {pending
            ? "Saving..."
            : mode === "create"
              ? "Submit listing"
              : "Save listing"}
        </button>
      </div>
      <ConfirmDialog
        open={confirming}
        title="Are you sure you want to submit?"
        confirmLabel="Submit"
        pending={pending}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          const form = formRef.current;
          if (form) restoreLogoFile(form);
          form?.requestSubmit();
        }}
      />
    </form>
  );
}

function TaglineField({
  defaultValue,
  error,
  onValueChange,
}: {
  defaultValue: string;
  error?: string;
  onValueChange: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const count = value.trim().length;
  const inRange = count >= 2 && count <= 140;
  const shownError = error && !inRange ? taglineProblem(value) : undefined;
  return (
    <Field
      label="Tagline"
      htmlFor="tagline"
      error={shownError}
      hint="One line that says what the product does."
    >
      <textarea
        id="tagline"
        name="tagline"
        required
        rows={2}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          onValueChange(event.target.value);
        }}
        className={inputClass}
      />
      <p
        className={`mt-2 text-xs ${count > 0 && !inRange ? "text-rose" : "text-muted"}`}
      >
        {count} / 140 characters
      </p>
    </Field>
  );
}

function FullDescriptionField({
  defaultValue,
  error,
  onValueChange,
}: {
  defaultValue: string;
  error?: string;
  onValueChange: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const count = countWords(value);
  const inRange = count >= 100 && count <= 500;
  const shownError =
    error && !inRange
      ? descriptionWordProblem("fullDescription", value)
      : undefined;
  return (
    <Field
      label="Full description"
      htmlFor="fullDescription"
      error={shownError}
      hint="100 to 500 words."
    >
      <textarea
        id="fullDescription"
        name="fullDescription"
        required
        rows={8}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          onValueChange(event.target.value);
        }}
        className={inputClass}
      />
      <p
        className={`mt-2 text-xs ${count > 0 && !inRange ? "text-rose" : "text-muted"}`}
      >
        {count} / 100–500 words
      </p>
    </Field>
  );
}

function ShortDescriptionField({
  defaultValue,
  error,
  onValueChange,
}: {
  defaultValue: string;
  error?: string;
  onValueChange: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const count = countWords(value);
  const inRange = count >= 20 && count <= 60;
  const shownError =
    error && !inRange
      ? descriptionWordProblem("shortDescription", value)
      : undefined;
  return (
    <Field
      label="Short description"
      htmlFor="shortDescription"
      error={shownError}
      hint="20 to 60 words."
    >
      <textarea
        id="shortDescription"
        name="shortDescription"
        required
        rows={4}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          onValueChange(event.target.value);
        }}
        className={inputClass}
      />
      <p
        className={`mt-2 text-xs ${count > 0 && !inRange ? "text-rose" : "text-muted"}`}
      >
        {count} / 20–60 words
      </p>
    </Field>
  );
}

function draftToListing(draft: ScrapeDraft): ListingFormValues {
  return {
    id: "",
    name: draft.name,
    websiteUrl: draft.websiteUrl,
    tagline: draft.tagline,
    shortDescription: draft.shortDescription,
    fullDescription: draft.fullDescription,
    features: draft.features,
    products: draft.products,
    benefits: draft.benefits,
    region: draft.region,
    pricingDetails: "",
    industry: draft.industry,
    tags: draft.tags,
    gallery: [],
    categoryId: "",
    categoryLabel: draft.category,
    businessType: draft.businessType,
    pricingModel: "",
    contactEmail: draft.contactEmail,
    twitterUrl: draft.twitterUrl,
    linkedinUrl: draft.linkedinUrl,
    productHuntUrl: "",
    githubUrl: draft.githubUrl,
    demoVideoUrl: draft.demoVideoUrl,
    logoUrl: draft.logoUrl || null,
    status: "pending",
    featured: false,
    rejectionNote: "",
  };
}

function ScrapedManualForm({
  categories,
  returnTo,
}: {
  categories: { id: string; name: string }[];
  returnTo?: string;
}) {
  const [listing, setListing] = useState<ListingFormValues | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(SCRAPE_DRAFT_KEY);
    if (raw) {
      try {
        const saved = JSON.parse(raw) as Partial<ScrapeDraft>;
        setListing(
          draftToListing({
            ...saved,
            name: saved.name || "",
            websiteUrl: saved.websiteUrl || "",
            tagline: saved.tagline || "",
            shortDescription: saved.shortDescription || "",
            fullDescription: saved.fullDescription || "",
            githubUrl: saved.githubUrl || "",
            demoVideoUrl: saved.demoVideoUrl || "",
            twitterUrl: saved.twitterUrl || "",
            linkedinUrl: saved.linkedinUrl || "",
            contactEmail: saved.contactEmail || "",
            logoUrl: saved.logoUrl || "",
            businessType: saved.businessType || "",
            industry: saved.industry || "",
            region: saved.region || "",
            products: saved.products || "",
            benefits: saved.benefits || "",
            tags: saved.tags || "",
            category: saved.category || "",
            features: saved.features || "",
          }),
        );
      } catch {
        sessionStorage.removeItem(SCRAPE_DRAFT_KEY);
      }
    }
    setReady(true);
  }, []);

  if (!ready)
    return (
      <p className="text-sm text-muted">Loading the details we found...</p>
    );
  return (
    <ListingFields
      mode="create"
      categories={categories}
      listing={listing}
      returnTo={returnTo}
    />
  );
}

function shownUrl(value?: string | null) {
  const trimmed = value?.trim() || "";
  if (trimmed === "http://" || trimmed === "https://") return "";
  return trimmed;
}

function websiteAddress(value: string) {
  const trimmed = value.trim().replace(/\s/g, "");
  if (!trimmed) return "https://";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

function CreateListingForm({ returnTo }: { returnTo?: string }) {
  const router = useRouter();
  const [launchUrl, setLaunchUrl] = useState("");
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState("");

  async function readWebsite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = websiteAddress(launchUrl);
    let hostname = "";
    try {
      hostname = new URL(address).hostname;
    } catch {
      hostname = "";
    }
    if (!hostname || !hostname.includes(".")) {
      setScrapeError("Enter a website address, such as example.com.");
      return;
    }
    setScraping(true);
    setScrapeError("");
    try {
      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: address }),
      });
      const data = (await response.json()) as {
        error?: string;
        name?: string;
        websiteUrl?: string;
        slogan?: string;
        description?: string;
        githubUrl?: string;
        demoVideoUrl?: string;
        twitterUrl?: string;
        linkedinUrl?: string;
        contactEmail?: string;
        logoUrl?: string;
        businessType?: string;
        industry?: string;
        region?: string;
        products?: string;
        benefits?: string;
        tags?: string;
        category?: string;
        features?: string;
      };
      if (!response.ok) {
        setScrapeError(data.error || "Could not read that website.");
        return;
      }
      const draft: ScrapeDraft = {
        name: data.name || "",
        websiteUrl: data.websiteUrl || address,
        tagline: data.slogan || "",
        shortDescription: "",
        fullDescription: data.description || "",
        githubUrl: data.githubUrl || "",
        demoVideoUrl: data.demoVideoUrl || "",
        twitterUrl: data.twitterUrl || "",
        linkedinUrl: data.linkedinUrl || "",
        contactEmail: data.contactEmail || "",
        logoUrl: data.logoUrl || "",
        businessType: data.businessType || "",
        industry: data.industry || "",
        region: data.region || "",
        products: data.products || "",
        benefits: data.benefits || "",
        tags: data.tags || "",
        category: data.category || "",
        features: data.features || "",
      };
      sessionStorage.setItem(SCRAPE_DRAFT_KEY, JSON.stringify(draft));
      if (returnTo) sessionStorage.setItem("blazly-submit-return", returnTo);
      router.push(
        returnTo ? `${returnTo}/manual?scraped=1` : "/submit/manual?scraped=1",
      );
    } catch {
      setScrapeError("Could not read that website.");
    } finally {
      setScraping(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className={submissionPanelClass}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-glow">
          Your website
        </p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight">
          Add a site to SaaSListingHub
        </h2>
        <p className="mt-3 text-base leading-7 text-muted">
          Enter the address. We read what the site shares, then open the form so
          you can fill anything that was left blank.
        </p>
        <div className="mt-6">
          <form
            noValidate
            onSubmit={readWebsite}
            className="flex flex-col gap-3 sm:flex-row sm:items-start"
          >
            <div className="min-w-0 flex-1">
              <label className="sr-only" htmlFor="launch-url">
                Website name
              </label>
              <input
                id="launch-url"
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={launchUrl}
                placeholder="https://"
                onChange={(event) => setLaunchUrl(event.target.value)}
                className={`${inputClass} h-14 w-full rounded-md px-4 text-base`}
              />
              <Link
                href={returnTo ? `${returnTo}/manual` : "/submit/manual"}
                className="mt-1.5 inline-block text-sm font-medium text-pine underline-offset-2 hover:underline"
                onClick={() => sessionStorage.removeItem(SCRAPE_DRAFT_KEY)}
              >
                Submit manually
              </Link>
            </div>
            <button
              type="submit"
              className={`${buttonClass} h-14 shrink-0 rounded-md px-6`}
              disabled={scraping}
            >
              {scraping ? "Reading the site..." : "Continue"}
            </button>
          </form>
        </div>
        {scrapeError ? (
          <p className="mt-3 text-sm text-rose">{scrapeError}</p>
        ) : null}
      </section>
    </div>
  );
}
