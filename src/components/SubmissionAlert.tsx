"use client";

import { Notice } from "@/components/Notice";

export const SUBMISSION_FIELDS: Record<string, string> = {
  name: "Business / product name",
  websiteUrl: "Website URL",
  tagline: "Tagline",
  shortDescription: "Short description",
  fullDescription: "Full description",
  features: "Features",
  products: "Products or services",
  benefits: "Benefits",
  region: "Region",
  industry: "Industry",
  tags: "Tags",
  categoryId: "Category",
  businessType: "Business type",
  pricingModel: "Pricing model",
  contactEmail: "Contact email",
  twitterUrl: "Twitter / X URL",
  linkedinUrl: "LinkedIn URL",
  productHuntUrl: "Product Hunt URL",
  githubUrl: "GitHub repo URL",
  demoVideoUrl: "Demo video",
  logo: "Business logo",
  gallery: "Screenshots",
};

const IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/x-png",
  "image/webp",
  "image/gif",
];
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "gif"];

export function countWords(value: string) {
  return value.trim() ? value.trim().split(/\s+/).filter(Boolean).length : 0;
}

export function descriptionWordProblem(
  name: "shortDescription" | "fullDescription",
  value: string,
) {
  const count = countWords(value);
  if (name === "shortDescription") {
    if (!value.trim())
      return "Short description is required. Use 20 to 60 words.";
    if (count < 20 || count > 60)
      return `Short description must be 20 to 60 words. It is ${count} words.`;
    return "";
  }
  if (!value.trim())
    return "Full description is required. Use 100 to 500 words.";
  if (count < 100 || count > 500)
    return `Full description must be 100 to 500 words. It is ${count} words.`;
  return "";
}

export function taglineProblem(value: string) {
  const count = value.trim().length;
  if (count < 2) return "Add a tagline.";
  if (count > 140)
    return `Tagline must be 140 characters or fewer. It is ${count} characters.`;
  return "";
}

export function withLiveDescriptionErrors(
  errors: Record<string, string>,
  values: {
    shortDescription?: string;
    fullDescription?: string;
    tagline?: string;
  },
) {
  const next = { ...errors };
  for (const name of ["shortDescription", "fullDescription"] as const) {
    if (!errors[name]) continue;
    const problem = descriptionWordProblem(name, values[name] || "");
    if (problem) next[name] = problem;
    else delete next[name];
  }
  if (errors.tagline) {
    const problem = taglineProblem(values.tagline || "");
    if (problem) next.tagline = problem;
    else delete next.tagline;
  }
  return next;
}

function acceptedImage(file: File) {
  if (IMAGE_TYPES.includes(file.type.toLowerCase())) return true;
  const extension = file.name.split(".").pop()?.toLowerCase() || "";
  return IMAGE_EXTENSIONS.includes(extension);
}

function fileProblem(el: HTMLInputElement) {
  const files = el.files ? Array.from(el.files) : [];
  if (files.length === 0) return "";
  const label = el.name === "gallery" ? "Screenshot" : "Logo";
  if (el.name === "gallery" && files.length > 4)
    return "Upload up to 4 screenshots.";
  for (const file of files) {
    if (file.size > 2 * 1024 * 1024) return `${label} must be 2MB or smaller.`;
    if (!acceptedImage(file)) {
      const shown = file.type || file.name || "an unsupported type";
      return `${label} must be a PNG, JPG, WEBP, or GIF. This file is ${shown}.`;
    }
  }
  return "";
}

function tooShort(name: string, label: string) {
  if (name === "name") return "Name must be at least 2 characters.";
  if (name === "tagline") return "Add a tagline.";
  if (name === "features") return "Add at least one feature.";
  if (name === "products") return "Add the products or services.";
  if (name === "tags") return "Add at least one tag.";
  if (name === "categoryId") return "Add a category.";
  if (name === "businessType") return "Add a business type.";
  return `${label} is too short.`;
}

export function collectFormProblems(form: HTMLFormElement) {
  const found: Record<string, string> = {};
  for (const el of Array.from(form.elements)) {
    if (!(
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement
    ))
      continue;
    if (
      !el.name ||
      el.disabled ||
      el.type === "hidden" ||
      el.type === "checkbox" ||
      el.type === "submit" ||
      el.type === "button"
    )
      continue;
    if (
      el.name === "id" ||
      el.name === "returnTo" ||
      el.name === "scrapedLogoUrl"
    )
      continue;

    if (el instanceof HTMLInputElement && el.type === "file") {
      const problem = fileProblem(el);
      if (problem) found[el.name] = problem;
      continue;
    }

    if (el instanceof HTMLInputElement && el.type === "url") {
      const value = el.value.trim();
      if (value === "http://" || value === "https://") el.value = "";
    }

    const label = SUBMISSION_FIELDS[el.name] || "This field";
    if (el.name === "shortDescription" || el.name === "fullDescription") {
      const problem = descriptionWordProblem(el.name, el.value);
      if (problem) found[el.name] = problem;
      continue;
    }
    if (el.name === "tagline") {
      const problem = taglineProblem(el.value);
      if (problem) found[el.name] = problem;
      continue;
    }
    if (el.validity.valueMissing) {
      found[el.name] = `${label} is required.`;
      continue;
    }
    if (
      el.validity.typeMismatch &&
      el instanceof HTMLInputElement &&
      el.type === "url"
    ) {
      found[el.name] =
        `${label} must be a valid URL starting with http:// or https://.`;
      continue;
    }
    if (
      el.validity.typeMismatch &&
      el instanceof HTMLInputElement &&
      el.type === "email"
    ) {
      found[el.name] = "Enter a valid contact email.";
      continue;
    }
    if (el.validity.tooShort) {
      found[el.name] = tooShort(el.name, label);
      continue;
    }
    if (el.validity.tooLong) {
      found[el.name] = `${label} is too long.`;
      continue;
    }
    if (!el.validity.valid)
      found[el.name] = el.validationMessage || `${label} is incorrect.`;
  }
  return found;
}

export function SubmissionAlert({
  error,
  fieldErrors,
  title = "Submission failed.",
}: {
  error?: string;
  fieldErrors?: Record<string, string>;
  title?: string;
}) {
  const entries = Object.entries(fieldErrors ?? {}).filter(([, message]) =>
    Boolean(message),
  );
  const extra =
    error && !entries.some(([, message]) => message === error) ? error : "";
  if (!extra && entries.length === 0) return null;

  return (
    <div id="submission-error" role="alert">
      <Notice tone="error">
        <p className="font-semibold">{title}</p>
        {extra ? <p className="mt-1">{extra}</p> : null}
        {entries.length > 0 ? (
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {entries.map(([key, message]) => (
              <li key={key}>
                <span className="font-medium">
                  {SUBMISSION_FIELDS[key] || "Field"}:
                </span>{" "}
                {message}
              </li>
            ))}
          </ul>
        ) : null}
      </Notice>
    </div>
  );
}
