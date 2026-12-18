import { getAdminDb } from "@/lib/firebase-admin";

export type WebsiteClaim = {
  id: string;
  status: string;
  slug: string;
  logoUrl: string;
};

export async function readWebsiteClaim(key: string, ignoreId?: string) {
  const db = getAdminDb();
  const snap = await db.collection("websiteKeys").doc(key).get();
  if (!snap.exists) return null;
  const id = String(snap.get("listingId") || "");
  if (!id || id === ignoreId) return null;
  const listing = await db.collection("listings").doc(id).get();
  if (!listing.exists) {
    return { id, status: "", slug: "", logoUrl: "" } satisfies WebsiteClaim;
  }
  return {
    id,
    status: String(listing.get("status") || ""),
    slug: String(listing.get("slug") || id),
    logoUrl: String(listing.get("logoUrl") || ""),
  } satisfies WebsiteClaim;
}

export async function releaseUnapprovedWebsite(key: string, ignoreId?: string) {
  const claim = await readWebsiteClaim(key, ignoreId);
  if (!claim || claim.status === "approved") return claim;
  const db = getAdminDb();
  const batch = db.batch();
  batch.delete(db.collection("listings").doc(claim.id));
  if (claim.slug) batch.delete(db.collection("slugs").doc(claim.slug));
  batch.delete(db.collection("websiteKeys").doc(key));
  await batch.commit();
  return claim;
}
