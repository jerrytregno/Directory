import { randomUUID } from "crypto";
import { getStorage } from "firebase-admin/storage";
import { getAdminDb } from "@/lib/firebase-admin";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

export function websiteLogoPath(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "firebasestorage.googleapis.com") return "";
    const encoded = parsed.pathname.split("/o/")[1];
    if (!encoded) return "";
    const objectPath = decodeURIComponent(encoded.split("?")[0] || "");
    if (!/^website-logos\/[A-Za-z0-9_-]{1,128}\/[A-Za-z0-9_-]{1,80}\.(png|jpg|webp|gif)$/.test(objectPath)) return "";
    return objectPath;
  } catch {
    return "";
  }
}

function bucketName() {
  return process.env.FIREBASE_STORAGE_BUCKET?.trim() || "";
}

export async function uploadWebsiteLogo(bytes: Uint8Array, extension: string, userId: string) {
  const contentType = CONTENT_TYPES[extension];
  if (!contentType) return { url: null as string | null, error: "Logo must be a PNG, JPG, WEBP, or GIF." };
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(userId)) return { url: null as string | null, error: "Sign in again before uploading a logo." };
  if (bytes.byteLength === 0) return { url: null as string | null, error: "The logo file was empty." };
  if (bytes.byteLength > MAX_LOGO_BYTES) return { url: null as string | null, error: "Logo must be 2MB or smaller." };

  const bucket = bucketName();
  if (!bucket) return { url: null as string | null, error: "Logo storage is not configured." };

  getAdminDb();
  const objectPath = `website-logos/${userId}/${randomUUID()}.${extension}`;
  const downloadToken = randomUUID();
  try {
    await getStorage()
      .bucket(bucket)
      .file(objectPath)
      .save(Buffer.from(bytes), {
        metadata: {
          contentType,
          metadata: { firebaseStorageDownloadTokens: downloadToken },
        },
      });
  } catch (error) {
    const message = error instanceof Error ? error.message.split("\n")[0] : "upload failed";
    console.error("website logo upload failed", message);
    return { url: null as string | null, error: "The logo could not be uploaded. Check the image and try again." };
  }

  const url = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(objectPath)}?alt=media&token=${downloadToken}`;
  return { url, error: null as string | null };
}

export async function deleteWebsiteLogo(url: string | null | undefined) {
  const objectPath = url ? websiteLogoPath(url) : "";
  const bucket = bucketName();
  if (!objectPath || !bucket) return;
  getAdminDb();
  await getStorage().bucket(bucket).file(objectPath).delete({ ignoreNotFound: true }).catch(() => undefined);
}
