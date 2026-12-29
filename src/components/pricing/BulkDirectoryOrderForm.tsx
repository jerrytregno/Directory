"use client";

import { useState } from "react";
import { Field } from "@/components/Field";
import { buttonClass, inputClass } from "@/lib/styles";

export function BulkDirectoryOrderForm({
  defaultName = "",
  defaultEmail = "",
}: {
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  return (
    <form
      className="mt-8 space-y-5 rounded-md border border-line bg-white p-5 sm:p-8"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError("");
        setFieldErrors({});
        try {
          const response = await fetch("/api/stripe/bulk-checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, websiteUrl }),
          });
          const payload = (await response.json().catch(() => null)) as
            | { url?: string; error?: string; fieldErrors?: Record<string, string> }
            | null;
          if (!response.ok || !payload?.url) {
            setFieldErrors(payload?.fieldErrors ?? {});
            setError(payload?.error || "Checkout could not be started. Try again.");
            setPending(false);
            return;
          }
          window.location.href = payload.url;
        } catch {
          setError("Checkout could not be started. Try again.");
          setPending(false);
        }
      }}
    >
      {error ? <p className="text-sm font-medium text-rose">{error}</p> : null}
      <Field label="Name" htmlFor="bulk-name" error={fieldErrors.name}>
        <input
          id="bulk-name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          autoComplete="name"
          className={inputClass}
        />
      </Field>
      <Field label="Email Address" htmlFor="bulk-email" error={fieldErrors.email}>
        <input
          id="bulk-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
          className={inputClass}
        />
      </Field>
      <Field
        label="Website URL"
        htmlFor="bulk-website"
        error={fieldErrors.websiteUrl}
      >
        <input
          id="bulk-website"
          name="websiteUrl"
          type="text"
          inputMode="url"
          value={websiteUrl}
          onChange={(event) => setWebsiteUrl(event.target.value)}
          required
          placeholder="https://"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={inputClass}
        />
      </Field>
      <button type="submit" className={`${buttonClass} h-11 w-full`} disabled={pending}>
        {pending ? "Redirecting to payment..." : "Proceed to Payment"}
      </button>
    </form>
  );
}
