import type { MetadataRoute } from "next";
import { getPublishedGuestPosts } from "@/lib/guest-posts";
import { articlesPath } from "@/lib/articles";
import { listStoredArticles } from "@/lib/article-store";
import { getCategories, getSitemapListings } from "@/lib/queries";
import { publicSiteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicSiteUrl();
  const [listings, categories, posts, articles] = await Promise.all([
    getSitemapListings(),
    getCategories(),
    getPublishedGuestPosts(),
    listStoredArticles(),
  ]);

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/categories`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/guest-posts`, changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/best-saas-directories`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}${articlesPath}`, changeFrequency: "weekly", priority: 0.8 },
    ...articles.map((article) => ({
      url: `${base}${articlesPath}/${article.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}/write-for-us`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/bulk-directory`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/advertise`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/advertise/request`, changeFrequency: "monthly", priority: 0.4 },
    ...categories.map((category) => ({
      url: `${base}/category/${category.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...listings.map((listing) => ({
      url: `${base}/listing/${listing.slug}`,
      lastModified: listing.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...posts.map((post) => ({
      url: `${base}/guest-posts/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
