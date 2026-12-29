"use client";

import { useState } from "react";

export function ListingLogo({
  name,
  logoUrl,
  size = "md",
}: {
  name: string;
  logoUrl?: string | null;
  size?: "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);
  if (!logoUrl || failed) return null;

  const dim = size === "lg" ? "h-16 w-16 rounded-sm" : "h-12 w-12 rounded-sm";
  return (
    <img
      src={logoUrl}
      alt={`${name} logo`}
      className={`${dim} border border-line bg-white object-contain p-1.5`}
      onError={() => setFailed(true)}
    />
  );
}
