import { readFile } from "fs/promises";
import path from "path";
import { uploadWebsiteLogo, websiteLogoPath } from "@/lib/logo-storage";
import { downloadPublicImage } from "@/lib/scrape-site";

const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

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

async function storeBytes(bytes: Uint8Array, extension: string, userId: string, current: string) {
  if (!extension) return current;
  const stored = await uploadWebsiteLogo(bytes, extension, userId);
  if (!stored.url) {
    console.error("approved logo was not stored", stored.error || "upload failed");
    return current;
  }
  return stored.url;
}

export async function archiveListingLogo(url: string | null | undefined, userId: string) {
  const current = url?.trim() || "";
  if (!current || !/^[A-Za-z0-9_-]{1,128}$/.test(userId)) return current;
  if (websiteLogoPath(current)) return current;

  if (current.startsWith("/uploads/")) {
    const filename = path.basename(current);
    const extension = filename.split(".").pop()?.toLowerCase() === "jpeg" ? "jpg" : filename.split(".").pop()?.toLowerCase() || "";
    try {
      const bytes = new Uint8Array(await readFile(path.join(process.cwd(), "public", "uploads", filename)));
      return storeBytes(bytes, ["png", "jpg", "webp", "gif"].includes(extension) ? extension : sniffExtension(bytes), userId, current);
    } catch (error) {
      console.error("approved local logo was not stored", error instanceof Error ? error.message.split("\n")[0] : "read failed");
      return current;
    }
  }

  if (!current.startsWith("http://") && !current.startsWith("https://")) return current;
  const image = await downloadPublicImage(current);
  if ("error" in image) {
    console.error("approved logo download failed", image.error);
    return current;
  }
  const extension = TYPES[image.type] || sniffExtension(image.bytes);
  return storeBytes(image.bytes, extension, userId, current);
}
