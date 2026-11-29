import type { MetadataRoute } from "next";
import { publicSiteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const base = publicSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/submit", "/my-posts", "/profile", "/write-for-us/submit"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
