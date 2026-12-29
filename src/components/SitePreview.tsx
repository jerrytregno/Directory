"use client";

import { useState } from "react";

export function SitePreview({
  url,
  imageUrl,
}: {
  url: string;
  imageUrl?: string | null;
}) {
  const [failed, setFailed] = useState(false);
  if (!imageUrl || failed) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block overflow-hidden rounded-md border border-line bg-white shadow-sm"
    >
      <img
        src={imageUrl}
        alt=""
        className="h-72 w-full object-cover object-top"
        onError={() => setFailed(true)}
      />
    </a>
  );
}
