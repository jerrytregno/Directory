import type { Firestore } from "firebase/firestore";
import { listingSchema, type ListingInput } from "@/lib/validators";
import { deleteLogo, saveGallery, saveLogo } from "@/lib/uploads";
import { getCategory, listCategories, slugExists } from "@/lib/store";
import { buildSearchText, fieldErrorsFromZod, formString, slugify, websiteKey } from "@/lib/utils";
import { readWebsiteClaim } from "@/lib/website-claim";
import type { ActionState } from "@/lib/types";

function optionalAddress(formData: FormData, key: string) {
  const value = formString(formData, key).trim();
  if (value === "http://" || value === "https://") return "";
  return value;
}

export function readListingForm(formData: FormData) {
  const parsed = listingSchema.safeParse({
    name: formString(formData, "name"),
    websiteUrl: formString(formData, "websiteUrl"),
    tagline: formString(formData, "tagline"),
    shortDescription: formString(formData, "shortDescription"),
    fullDescription: formString(formData, "fullDescription"),
    features: formString(formData, "features"),
    products: formString(formData, "products"),
    benefits: formString(formData, "benefits"),
    region: formString(formData, "region"),
    pricingDetails: formString(formData, "pricingDetails"),
    industry: formString(formData, "industry"),
    tags: formString(formData, "tags"),
    categoryId: formString(formData, "categoryId"),
    businessType: formString(formData, "businessType"),
    pricingModel: formString(formData, "pricingModel"),
    contactEmail: formString(formData, "contactEmail"),
    twitterUrl: optionalAddress(formData, "twitterUrl"),
    linkedinUrl: optionalAddress(formData, "linkedinUrl"),
    productHuntUrl: optionalAddress(formData, "productHuntUrl"),
    githubUrl: optionalAddress(formData, "githubUrl"),
    demoVideoUrl: optionalAddress(formData, "demoVideoUrl"),
  });

  if (!parsed.success) {
    return { ok: false as const, state: { fieldErrors: fieldErrorsFromZod(parsed.error) } satisfies ActionState };
  }

  return { ok: true as const, data: parsed.data };
}

export async function buildListingWrite(db: Firestore, input: ListingInput, owner: { name: string; email: string }) {
  const categoryText = input.categoryId.trim();
  let category = categoryText ? await getCategory(db, categoryText) : null;
  if (categoryText && !category) {
    const categories = await listCategories(db);
    category = categories.find((item) => item.name.toLowerCase() === categoryText.toLowerCase()) ?? null;
  }

  let key = "";
  try {
    key = websiteKey(input.websiteUrl);
  } catch {
    return { ok: false as const, error: "Enter a valid website URL." };
  }

  const data = {
    name: input.name,
    websiteUrl: input.websiteUrl.trim(),
    websiteKey: key,
    tagline: input.tagline,
    shortDescription: input.shortDescription,
    fullDescription: input.fullDescription,
    features: input.features,
    products: input.products,
    benefits: input.benefits,
    region: input.region,
    pricingDetails: input.pricingDetails,
    industry: input.industry,
    tags: input.tags,
    categoryId: category?.id ?? "",
    businessType: input.businessType,
    pricingModel: input.pricingModel,
    contactEmail: input.contactEmail.toLowerCase(),
    twitterUrl: input.twitterUrl,
    linkedinUrl: input.linkedinUrl,
    productHuntUrl: input.productHuntUrl,
    githubUrl: input.githubUrl,
    demoVideoUrl: input.demoVideoUrl,
    ownerName: owner.name,
    ownerEmail: owner.email.toLowerCase(),
    searchText: buildSearchText([
      input.name,
      input.tagline,
      input.shortDescription,
      input.fullDescription,
      input.features,
      input.products,
      input.benefits,
      input.region,
      input.tags,
      input.industry,
      input.websiteUrl,
      input.githubUrl,
      input.demoVideoUrl,
      key,
      category?.name ?? categoryText,
      input.businessType,
      input.pricingModel,
      owner.name,
      owner.email,
    ]),
  };

  return { ok: true as const, key, data };
}

export async function createUniqueSlug(db: Firestore, name: string) {
  const base = slugify(name);
  let slug = base;
  let count = 2;

  while (await slugExists(db, slug)) {
    slug = `${base.slice(0, 54)}-${count}`;
    count += 1;
    if (count > 50) throw new Error("SLUG_TAKEN");
  }

  return slug;
}

export async function resolveGallery(formData: FormData, current: string[]) {
  const remove = formString(formData, "removeGallery") === "on";
  const uploaded = await saveGallery(formData.getAll("gallery"));
  if (uploaded.error) return { error: uploaded.error, urls: current };
  if (uploaded.urls.length > 0) {
    await Promise.all(current.map((url) => deleteLogo(url)));
    return { urls: uploaded.urls };
  }
  if (remove) {
    await Promise.all(current.map((url) => deleteLogo(url)));
    return { urls: [] as string[] };
  }
  return { urls: current };
}

export async function resolveLogo(formData: FormData, currentUrl: string | null) {
  const uploaded = await saveLogo(formData.get("logo"));
  if (uploaded.error) return { error: uploaded.error, url: currentUrl, previousUrl: null as string | null };

  const remove = formString(formData, "removeLogo") === "on";
  if (uploaded.url) return { url: uploaded.url, previousUrl: currentUrl };
  if (remove) return { url: null, previousUrl: currentUrl };
  return { url: currentUrl, previousUrl: null as string | null };
}

export async function commitReplacedLogo(previousUrl: string | null | undefined, nextUrl: string | null) {
  if (previousUrl && previousUrl !== nextUrl) await deleteLogo(previousUrl);
}

export async function discardUploadedLogo(previousUrl: string | null | undefined, nextUrl: string | null) {
  if (nextUrl && nextUrl !== previousUrl) await deleteLogo(nextUrl);
}

export async function findDuplicateWebsite(_db: Firestore, key: string, ignoreId?: string) {
  const claim = await readWebsiteClaim(key, ignoreId);
  if (claim?.status === "approved") return { id: claim.id };
  return null;
}
