export function isNavigationError(error: unknown) {
  if (typeof error !== "object" || error === null) return false;
  const record = error as { digest?: unknown; message?: unknown };
  const digest = String(record.digest ?? "");
  const message = String(record.message ?? "");
  return (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    message === "NEXT_REDIRECT" ||
    message === "NEXT_NOT_FOUND"
  );
}

export function errorText(error: unknown, fallback: string) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message?: unknown }).message ?? "")
        : "";
  const trimmed = message.trim();
  if (trimmed && trimmed.length < 400 && !trimmed.startsWith("NEXT_")) return trimmed;
  return fallback;
}
