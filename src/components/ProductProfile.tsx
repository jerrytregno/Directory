"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { SitePreview } from "@/components/SitePreview";

function linesOf(value?: string) {
  return (value || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function ProductProfile({
  name,
  websiteUrl,
  introduction,
  category,
  addedOn,
  tags = [],
  previewUrl,
  description,
  products,
  features,
  benefits,
  pricing,
  actions,
  updateHref,
  notice,
}: {
  name: string;
  websiteUrl: string;
  introduction?: string;
  category?: { name: string; href: string };
  addedOn?: string;
  tags?: string[];
  previewUrl?: string | null;
  description?: string;
  products?: string;
  features?: string;
  benefits?: string;
  pricing?: string;
  actions?: ReactNode;
  updateHref?: string;
  notice?: ReactNode;
}) {
  const productLines = linesOf(products);
  const featureLines = linesOf(features);
  const benefitLines = linesOf(benefits);
  const sections = [
    description
      ? { id: "product-information", label: "Product Information" }
      : null,
    productLines.length > 0 ? { id: "products", label: "Products" } : null,
    featureLines.length > 0 ? { id: "features", label: "Features" } : null,
    benefitLines.length > 0 ? { id: "benefits", label: "Benefits" } : null,
    pricing ? { id: "pricing", label: "Pricing" } : null,
  ].filter((section): section is { id: string; label: string } =>
    Boolean(section),
  );
  const pills = [
    ...new Set([
      "Website",
      ...(category ? [category.name] : []),
      ...tags.filter((tag) => tag && tag !== category?.name),
    ]),
  ];
  const showPreview = Boolean(previewUrl);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        {category ? (
          <>
            <span aria-hidden="true">›</span>
            <Link href={category.href} className="hover:text-ink">
              {category.name}
            </Link>
          </>
        ) : null}
        <span aria-hidden="true">›</span>
        <span className="text-ink">{name}</span>
      </nav>

      {notice ? <div className="mt-4">{notice}</div> : null}

      <div
        className={`mt-6 grid items-start gap-8 ${showPreview || updateHref ? "lg:grid-cols-[minmax(0,1fr)_420px]" : ""}`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {name}
            </h1>
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-pine px-4 py-2 text-sm font-semibold text-white hover:bg-pine-dark"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M14 5h5v5" />
                <path d="M19 5 10 14" />
                <path d="M19 13v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6" />
              </svg>
              Open site
            </a>
            {actions}
          </div>

          <dl className="mt-6 space-y-3 text-sm">
            {introduction ? (
              <div className="grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
                <dt className="font-semibold text-ink">Introduction</dt>
                <dd className="text-[#334155]">{introduction}</dd>
              </div>
            ) : null}
            {addedOn ? (
              <div className="grid gap-1 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-4">
                <dt className="font-semibold text-ink">Added on</dt>
                <dd className="text-[#334155]">{addedOn}</dd>
              </div>
            ) : null}
          </dl>

          <ul className="mt-5 flex flex-wrap gap-2">
            {pills.map((pill) =>
              pill === "Website" ? (
                <li key={pill}>
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-sm border border-line bg-white px-2.5 py-1 text-sm text-ink hover:border-pine/40 hover:text-pine"
                  >
                    Website
                  </a>
                </li>
              ) : (
                <li
                  key={pill}
                  className="inline-flex rounded-sm bg-sand px-2.5 py-1 text-sm font-medium text-ink"
                >
                  {pill}
                </li>
              ),
            )}
          </ul>
        </div>

        {showPreview || updateHref ? (
          <div>
            {showPreview ? (
              <SitePreview url={websiteUrl} imageUrl={previewUrl} />
            ) : null}
            {updateHref ? (
              <div className="mt-3 flex justify-end">
                <Link
                  href={updateHref}
                  className="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-pine/40 hover:text-pine"
                >
                  Update this tool
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {sections.length > 0 ? (
        <div className="mt-10 rounded-md border border-line bg-white px-5 py-6 sm:px-8">
          <ProductTabs sections={sections} />
          {description ? (
            <section id="product-information" className="mt-8 scroll-mt-24">
              <p className="whitespace-pre-wrap text-base leading-7 text-[#334155]">
                {description}
              </p>
            </section>
          ) : null}
          {productLines.length > 0 ? (
            <section id="products" className="mt-10 scroll-mt-24">
              <DetailList title="Products" items={productLines} />
            </section>
          ) : null}
          {featureLines.length > 0 ? (
            <section id="features" className="mt-10 scroll-mt-24">
              <DetailList title="Features" items={featureLines} />
            </section>
          ) : null}
          {benefitLines.length > 0 ? (
            <section id="benefits" className="mt-10 scroll-mt-24">
              <DetailList title="Benefits" items={benefitLines} />
            </section>
          ) : null}
          {pricing ? (
            <section id="pricing" className="mt-10 scroll-mt-24">
              <h2 className="text-xl font-semibold">Pricing</h2>
              <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-[#334155]">
                {pricing}
              </p>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ProductTabs({
  sections,
}: {
  sections: { id: string; label: string }[];
}) {
  const [active, setActive] = useState(sections[0]?.id ?? "");

  return (
    <div className="border-b border-line">
      <div className="-mb-px flex gap-6 overflow-x-auto text-[15px] font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sections.map((section) => {
          const selected = active === section.id;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setActive(section.id)}
              className={`shrink-0 border-b-2 pb-3 ${selected ? "border-pine text-pine" : "border-transparent text-ink hover:text-pine"}`}
            >
              {section.label}
            </a>
          );
        })}
      </div>
    </div>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-4 space-y-2">
        {items.map((item, index) => (
          <li
            key={`${index}-${item}`}
            className="flex gap-3 text-sm leading-6 text-[#334155]"
          >
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-pine" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
