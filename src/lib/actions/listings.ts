"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { withUserFirestore } from "@/lib/request-db";
import { buildListingWrite, commitReplacedLogo, createUniqueSlug, discardUploadedLogo, findDuplicateWebsite, readListingForm, resolveGallery, resolveLogo } from "@/lib/listing-data";
import { deleteListing, getListing, insertListing, isPermissionDenied, updateListing } from "@/lib/store";
import { forgetLaunch, getLiveLaunch, rememberLaunch } from "@/lib/live-launches";
import { errorText, isNavigationError } from "@/lib/navigation-error";
import { deleteLogo, saveRemoteLogo } from "@/lib/uploads";
import { releaseUnapprovedWebsite } from "@/lib/website-claim";
import type { ActionState } from "@/lib/types";
import { formString, isUniqueConflict, websiteLogoUrl } from "@/lib/utils";

function refresh() {
  revalidatePath("/", "layout");
}

function caughtFailure(error: unknown): ActionState {
  if (isNavigationError(error)) throw error;
  return saveError(error) ?? { error: errorText(error, "The listing could not be saved.") };
}

function publicLogoUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

async function storedLogo(remote: string) {
  try {
    const saved = await saveRemoteLogo(remote);
    if (saved.url) return { url: saved.url, error: null as string | null };
    if (saved.error && /not configured|could not be uploaded|Sign in again/i.test(saved.error)) {
      return { url: null as string | null, error: saved.error };
    }
  } catch (error) {
    console.error("website logo copy failed", error instanceof Error ? error.message.split("\n")[0] : "copy failed");
  }
  return { url: remote, error: null as string | null };
}

async function logoForNewListing(formData: FormData, websiteUrl: string) {
  const uploaded = await resolveLogo(formData, null);
  if (uploaded.url) return { url: uploaded.url, error: null as string | null };
  if (uploaded.error) return { url: null as string | null, error: uploaded.error };

  const removed = formString(formData, "removeLogo") === "on";
  const scraped = removed ? "" : publicLogoUrl(formString(formData, "scrapedLogoUrl"));
  if (scraped) return storedLogo(scraped);

  const favicon = websiteLogoUrl(websiteUrl);
  if (favicon) return storedLogo(favicon);

  return { url: null as string | null, error: null as string | null };
}

function writeFailure(error: string): ActionState {
  if (/website url/i.test(error)) return { fieldErrors: { websiteUrl: error } };
  return { error };
}

function saveError(error: unknown): ActionState | null {
  if (isUniqueConflict(error)) {
    return { fieldErrors: { websiteUrl: "A listing for this website already exists." } };
  }
  if (error instanceof Error && error.message === "SLUG_TAKEN") {
    return { error: "That name is too close to an existing listing. Try a slightly different name." };
  }
  if (isPermissionDenied(error)) {
    return { error: "Firestore rejected this change. Publish the SaaSListingHub security rules, then try again." };
  }
  return null;
}

export async function createListing(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) redirect("/signup?next=/submit");

  const parsed = readListingForm(formData);
  if (!parsed.ok) return parsed.state;

  let result: { ok: true } | { ok: false; state: ActionState };
  try {
    result = await withUserFirestore(async (db) => {
      const built = await buildListingWrite(db, parsed.data, session);
      if (!built.ok) return { ok: false as const, state: writeFailure(built.error) };

      if (await findDuplicateWebsite(db, built.key)) {
        return {
          ok: false as const,
          state: { fieldErrors: { websiteUrl: "A listing for this website already exists." } } satisfies ActionState,
        };
      }

      const logo = await logoForNewListing(formData, parsed.data.websiteUrl);
      if (logo.error) {
        return { ok: false as const, state: { fieldErrors: { logo: logo.error } } };
      }
      const gallery = await resolveGallery(formData, []);
      if (gallery.error) {
        await deleteLogo(logo.url);
        return { ok: false as const, state: { fieldErrors: { gallery: gallery.error } } satisfies ActionState };
      }

      let slug = "";
      let replacedLogo = "";
      try {
        const replaced = await releaseUnapprovedWebsite(built.key);
        replacedLogo = replaced && replaced.status !== "approved" ? replaced.logoUrl : "";
        slug = await createUniqueSlug(db, parsed.data.name);
        await insertListing(db, {
          ...built.data,
          slug,
          userId: session.id,
          logoUrl: logo.url,
          gallery: gallery.urls,
          status: "pending",
          featured: false,
        });
      } catch (error) {
        await deleteLogo(logo.url);
        await Promise.all(gallery.urls.map((url) => deleteLogo(url)));
        return { ok: false as const, state: caughtFailure(error) };
      }

      if (replacedLogo && replacedLogo !== logo.url) await deleteLogo(replacedLogo);

      try {
        rememberLaunch({
          slug,
          name: built.data.name,
          slogan: built.data.tagline || built.data.shortDescription,
          logo: logo.url || "",
          url: built.data.websiteUrl,
          domain: built.data.websiteKey,
          tags: built.data.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          pricing: built.data.pricingModel,
          createdAt: new Date().toISOString(),
        });
      } catch {
        // A local file error must not undo a listing that is already saved.
      }

      return { ok: true as const };
    });
  } catch (error) {
    return caughtFailure(error);
  }

  if (!result.ok) return result.state;
  refresh();
  const next = formString(formData, "returnTo");
  redirect(next === "/admin/submit" ? "/admin/submit?submitted=1" : "/submit?submitted=1");
}

export async function updateOwnListing(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  const id = formString(formData, "id");
  if (!session) redirect(`/login?next=/profile/${id}/edit`);
  const parsed = readListingForm(formData);
  if (!parsed.ok) return parsed.state;

  let result: { ok: true } | { ok: false; state: ActionState };
  try {
    result = await withUserFirestore(async (db) => {
      const existing = await getListing(db, id);
      if (!existing || existing.userId !== session.id) return { ok: false as const, state: { error: "Listing not found." } };

      const built = await buildListingWrite(db, parsed.data, session);
      if (!built.ok) return { ok: false as const, state: writeFailure(built.error) };

      if (await findDuplicateWebsite(db, built.key, existing.id)) {
        return {
          ok: false as const,
          state: { fieldErrors: { websiteUrl: "A listing for this website already exists." } } satisfies ActionState,
        };
      }

      const logo = await resolveLogo(formData, existing.logoUrl);
      if (logo.error) return { ok: false as const, state: { fieldErrors: { logo: logo.error } } satisfies ActionState };
      if (!logo.url) {
        return {
          ok: false as const,
          state: { fieldErrors: { logo: "Add a business logo. Upload a PNG, JPG, WEBP, or GIF up to 2MB." } } satisfies ActionState,
        };
      }
      const gallery = await resolveGallery(formData, existing.gallery);
      if (gallery.error) {
        await discardUploadedLogo(existing.logoUrl, logo.url);
        return { ok: false as const, state: { fieldErrors: { gallery: gallery.error } } satisfies ActionState };
      }

      const replaced = await releaseUnapprovedWebsite(built.key, existing.id);
      try {
        await updateListing(db, existing.id, {
          ...built.data,
          logoUrl: logo.url,
          gallery: gallery.urls,
          status: "pending",
          featured: false,
          rejectionNote: "",
        });
      } catch (error) {
        await discardUploadedLogo(existing.logoUrl, logo.url);
        return { ok: false as const, state: caughtFailure(error) };
      }

      await commitReplacedLogo(logo.previousUrl, logo.url);
      if (replaced && replaced.status !== "approved" && replaced.logoUrl && replaced.logoUrl !== logo.url) {
        await deleteLogo(replaced.logoUrl);
      }

      try {
        rememberLaunch({
          slug: existing.slug,
          name: built.data.name,
          slogan: built.data.tagline || built.data.shortDescription,
          logo: logo.url || "",
          url: built.data.websiteUrl,
          domain: built.data.websiteKey,
          tags: built.data.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          pricing: built.data.pricingModel,
          createdAt: getLiveLaunch(existing.slug)?.createdAt || existing.createdAt.toISOString(),
        });
      } catch {
        // A local file error must not undo a listing that is already saved.
      }

      return { ok: true as const };
    });
  } catch (error) {
    return caughtFailure(error);
  }

  if (!result.ok) return result.state;
  refresh();
  redirect("/submitted-tools?updated=1");
}

export async function deleteOwnListing(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login?next=/submit");

  const id = formString(formData, "id");
  const listing = await withUserFirestore(async (db) => {
    const existing = await getListing(db, id);
    if (!existing || existing.userId !== session.id) return null;
    await deleteListing(db, id);
    return existing;
  });

  if (!listing) {
    redirect("/submit?error=You%20can%20only%20delete%20your%20own%20listings");
  }

  await deleteLogo(listing.logoUrl);
  await Promise.all(listing.gallery.map((url) => deleteLogo(url)));
  forgetLaunch(listing.slug);
  refresh();
  redirect("/submit?deleted=1");
}
