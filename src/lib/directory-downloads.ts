import { getAdminDb } from "@/lib/firebase-admin";
import type { SessionUser } from "@/lib/types";

const COLLECTION = "directoryDownloads";

export async function saveDirectoryDownload(user: SessionUser) {
  const db = getAdminDb();
  const ref = db.collection(COLLECTION).doc(user.id);
  const existing = await ref.get();
  const now = new Date().toISOString();
  await ref.set(
    {
      email: user.email.toLowerCase(),
      name: user.name,
      userId: user.id,
      source: "best-saas-directories",
      createdAt: existing.exists ? existing.get("createdAt") ?? now : now,
      lastDownloadAt: now,
    },
    { merge: true },
  );
}
