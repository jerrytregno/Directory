import { randomUUID } from "crypto";
import { getStorage } from "firebase-admin/storage";
import { getAdminDb } from "@/lib/firebase-admin";

const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function saveArticleImage(file: File) {
  if (file.size === 0) return { url: null as string | null };
  if (file.size > 2 * 1024 * 1024) return { url: null, error: "Author photo must be 2MB or smaller." };
  const extension = TYPES[file.type];
  if (!extension) return { url: null, error: "Author photo must be a PNG, JPG, WEBP, or GIF." };

  const bucketName = process.env.FIREBASE_STORAGE_BUCKET?.trim();
  if (!bucketName) return { url: null, error: "FIREBASE_STORAGE_BUCKET is missing." };

  getAdminDb();
  const objectPath = `articles/${randomUUID()}.${extension}`;
  const token = randomUUID();
  await getStorage()
    .bucket(bucketName)
    .file(objectPath)
    .save(Buffer.from(await file.arrayBuffer()), {
      metadata: {
        contentType: file.type,
        metadata: { firebaseStorageDownloadTokens: token },
      },
    });

  const url = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`;
  return { url };
}
