import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { getSession } from "@/lib/auth";
import { deleteWebsiteLogo, uploadWebsiteLogo } from "@/lib/logo-storage";
import { downloadPublicImage } from "@/lib/scrape-site";

const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/x-png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/pjpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

type Upload = Blob & { name?: string; type?: string };

export function asUpload(value: FormDataEntryValue | null): Upload | null {
  if (!value || typeof value === "string") return null;
  const file = value as Upload;
  if (typeof file.size !== "number" || file.size <= 0 || typeof file.arrayBuffer !== "function") return null;
  return file;
}

function extensionFor(file: Upload) {
  const fromType = TYPES[(file.type || "").toLowerCase()];
  if (fromType) return fromType;
  const extension = (file.name || "").split(".").pop()?.toLowerCase() || "";
  if (extension === "jpeg") return "jpg";
  if (extension === "jpg" || extension === "png" || extension === "webp" || extension === "gif") return extension;
  return "";
}

function sniffExtension(bytes: Uint8Array) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return "gif";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  return "";
}

async function writeImage(file: Upload, label: string) {
  if (file.size === 0) return { url: null as string | null };
  if (file.size > 2 * 1024 * 1024) return { url: null, error: `${label} must be 2MB or smaller.` };
  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = extensionFor(file) || sniffExtension(bytes);
  if (!extension) return { url: null, error: `${label} must be a PNG, JPG, WEBP, or GIF.` };
  const filename = `${randomUUID()}.${extension}`;
  const directory = path.join(process.cwd(), "public", "uploads");
  try {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), bytes);
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    if (code === "EROFS" || code === "EACCES") return { url: null as string | null };
    const message = error instanceof Error ? error.message : "The image could not be saved.";
    if (/read-only file system/i.test(message)) return { url: null as string | null };
    return { url: null, error: message };
  }
  return { url: `/uploads/${filename}` };
}

export async function savePublicImage(file: File, label = "Image") {
  return writeImage(file, label);
}

async function logoOwnerId() {
  const session = await getSession();
  return session?.id || "";
}

export async function saveRemoteLogo(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return { url: null as string | null, error: "No logo address was provided." };
  const image = await downloadPublicImage(trimmed);
  if ("error" in image) return { url: null as string | null, error: image.error };
  const extension = TYPES[image.type] || sniffExtension(image.bytes);
  if (!extension || !["png", "jpg", "webp", "gif"].includes(extension)) {
    return { url: null as string | null, error: "The logo must be a PNG, JPG, WEBP, or GIF." };
  }
  if (image.bytes.byteLength > 2 * 1024 * 1024) {
    return { url: null as string | null, error: "Logo must be 2MB or smaller." };
  }
  const userId = await logoOwnerId();
  if (!userId) return { url: null as string | null, error: "Sign in again before uploading a logo." };
  return uploadWebsiteLogo(image.bytes, extension, userId);
}

export async function saveLogo(file: FormDataEntryValue | null) {
  const upload = asUpload(file);
  if (!upload) return { url: null as string | null, error: null as string | null };
  if (upload.size > 2 * 1024 * 1024) return { url: null as string | null, error: "Logo must be 2MB or smaller." };
  const bytes = new Uint8Array(await upload.arrayBuffer());
  const extension = extensionFor(upload) || sniffExtension(bytes);
  if (!extension) return { url: null as string | null, error: "Logo must be a PNG, JPG, WEBP, or GIF." };
  const userId = await logoOwnerId();
  if (!userId) return { url: null as string | null, error: "Sign in again before uploading a logo." };
  return uploadWebsiteLogo(bytes, extension, userId);
}

export async function saveGallery(files: FormDataEntryValue[]) {
  const images = files.map((file) => asUpload(file)).filter((file): file is Upload => Boolean(file)).slice(0, 4);
  const urls: string[] = [];
  for (const file of images) {
    const saved = await writeImage(file, "Screenshot");
    if (saved.error) return { urls, error: saved.error };
    if (saved.url) urls.push(saved.url);
  }
  return { urls };
}

export async function deleteLogo(url: string | null | undefined) {
  if (!url) return;
  if (url.startsWith("/uploads/")) {
    const filename = path.basename(url);
    await unlink(path.join(process.cwd(), "public", "uploads", filename)).catch(() => undefined);
    return;
  }
  await deleteWebsiteLogo(url);
}
