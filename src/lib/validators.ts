import { z } from "zod";
import { INDUSTRIES, PRICING_MODELS } from "@/lib/constants";

const requiredUrl = z
  .string()
  .trim()
  .min(1, "Website URL is required.")
  .max(300)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid URL starting with http:// or https://.");

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid URL starting with http:// or https://.");

function httpUrl(emptyMessage: string) {
  return z
    .string()
    .trim()
    .min(1, emptyMessage)
    .max(300)
    .refine((value) => {
      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }, "Enter a valid URL starting with http:// or https://.");
}

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80, "Name must be 80 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  website: optionalUrl,
  githubUrl: httpUrl("Add a GitHub URL."),
  linkedinUrl: httpUrl("Add a LinkedIn URL."),
  about: z.string().trim().max(1000, "About must be 1000 characters or fewer."),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80, "Name must be 80 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(72),
});

export const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const resetSchema = z.object({
  token: z.string().trim().min(20, "This reset link is invalid."),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
});

function wordCount(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

export const listingSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80, "Name must be 80 characters or fewer."),
  websiteUrl: requiredUrl,
  tagline: z.string().trim().min(2, "Add a tagline.").max(140, "Tagline must be 140 characters or fewer."),
  shortDescription: z
    .string()
    .trim()
    .max(2000, "Short description must be 60 words or fewer.")
    .refine((value) => {
      const count = wordCount(value);
      return count >= 20 && count <= 60;
    }, "Short description must be 20 to 60 words."),
  fullDescription: z
    .string()
    .trim()
    .max(8000, "Full description must be 500 words or fewer.")
    .refine((value) => {
      const count = wordCount(value);
      return count >= 100 && count <= 500;
    }, "Full description must be 100 to 500 words."),
  features: z.string().trim().min(2, "Add at least one feature.").max(2000, "Features must be 2000 characters or fewer."),
  products: z.string().trim().min(2, "Add the products or services.").max(2000, "Products must be 2000 characters or fewer."),
  benefits: z.string().trim().max(2000, "Benefits must be 2000 characters or fewer."),
  region: z.string().trim().max(80, "Region must be 80 characters or fewer."),
  pricingDetails: z.string().trim().max(1000, "Pricing details must be 1000 characters or fewer."),
  industry: z
    .string()
    .trim()
    .refine((value) => value === "" || (INDUSTRIES as readonly string[]).includes(value), "Choose an industry."),
  tags: z.string().trim().min(2, "Add at least one tag.").max(200, "Tags must be 200 characters or fewer."),
  categoryId: z.string().trim().min(2, "Add a category.").max(80, "Category must be 80 characters or fewer."),
  businessType: z.string().trim().min(2, "Add a business type.").max(40, "Business type must be 40 characters or fewer."),
  pricingModel: z
    .string()
    .trim()
    .refine((value) => value === "" || (PRICING_MODELS as readonly string[]).includes(value), "Choose a pricing model."),
  contactEmail: z
    .string()
    .trim()
    .max(120)
    .refine(
      (value) => value === "" || z.string().email().safeParse(value).success,
      "Enter a valid contact email.",
    ),
  twitterUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  productHuntUrl: optionalUrl,
  githubUrl: optionalUrl,
  demoVideoUrl: optionalUrl,
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(40, "Name must be 40 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(10, "Add a short description.")
    .max(160, "Description must be 160 characters or fewer."),
});

export const reviewSchema = z.object({
  listingId: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1, "Choose a rating from 1 to 5.").max(5),
  body: z.string().trim().min(10, "Write at least 10 characters.").max(10000, "Reviews must be 10000 characters or fewer."),
});

export const claimSchema = z.object({
  listingId: z.string().trim().min(1),
  message: z.string().trim().min(20, "Explain how you represent this business, in at least 20 characters.").max(1000),
});

export const reportSchema = z.object({
  listingId: z.string().trim().min(1),
  reviewId: z.string().trim().min(1),
  reason: z.string().trim().min(10, "Describe the problem in at least 10 characters.").max(500),
});

export type ListingInput = z.infer<typeof listingSchema>;
