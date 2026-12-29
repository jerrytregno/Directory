"use client";

import { useActionState } from "react";
import { updateProfile } from "@/lib/actions/auth";
import { buttonClass, inputClass } from "@/lib/styles";
import { initialActionState } from "@/lib/types";

export function ProfileDetailsForm({
  name,
  email,
  website,
  githubUrl,
  linkedinUrl,
  about,
}: {
  name: string;
  email: string;
  website: string;
  githubUrl: string;
  linkedinUrl: string;
  about: string;
}) {
  const [state, action, pending] = useActionState(
    updateProfile,
    initialActionState,
  );
  const error = (field: string) => state.fieldErrors?.[field];

  return (
    <form
      action={action}
      className="mt-8 space-y-5 rounded-md border border-line bg-white p-5 sm:p-8"
    >
      {state.error ? (
        <p className="text-sm font-medium text-rose">{state.error}</p>
      ) : null}
      <label className="block text-sm font-semibold text-ink" htmlFor="name">
        Name
        <input
          id="name"
          name="name"
          required
          minLength={2}
          maxLength={80}
          defaultValue={name}
          className={`${inputClass} mt-2`}
        />
        {error("name") ? (
          <span className="mt-1 block font-medium text-rose">
            {error("name")}
          </span>
        ) : null}
      </label>
      <label className="block text-sm font-semibold text-ink" htmlFor="email">
        Email id
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={160}
          defaultValue={email}
          className={`${inputClass} mt-2`}
        />
        {error("email") ? (
          <span className="mt-1 block font-medium text-rose">
            {error("email")}
          </span>
        ) : null}
      </label>
      <label className="block text-sm font-semibold text-ink" htmlFor="website">
        Website (optional)
        <input
          id="website"
          name="website"
          type="url"
          defaultValue={website}
          placeholder="https://"
          className={`${inputClass} mt-2`}
        />
        {error("website") ? (
          <span className="mt-1 block font-medium text-rose">
            {error("website")}
          </span>
        ) : null}
      </label>
      <div className="grid gap-5 md:grid-cols-2">
        <label
          className="block text-sm font-semibold text-ink"
          htmlFor="githubUrl"
        >
          GitHub
          <input
            id="githubUrl"
            name="githubUrl"
            type="url"
            required
            defaultValue={githubUrl}
            placeholder="https://"
            className={`${inputClass} mt-2`}
          />
          {error("githubUrl") ? (
            <span className="mt-1 block font-medium text-rose">
              {error("githubUrl")}
            </span>
          ) : null}
        </label>
        <label
          className="block text-sm font-semibold text-ink"
          htmlFor="linkedinUrl"
        >
          LinkedIn
          <input
            id="linkedinUrl"
            name="linkedinUrl"
            type="url"
            required
            defaultValue={linkedinUrl}
            placeholder="https://"
            className={`${inputClass} mt-2`}
          />
          {error("linkedinUrl") ? (
            <span className="mt-1 block font-medium text-rose">
              {error("linkedinUrl")}
            </span>
          ) : null}
        </label>
      </div>
      <label className="block text-sm font-semibold text-ink" htmlFor="about">
        About (optional)
        <textarea
          id="about"
          name="about"
          maxLength={1000}
          rows={4}
          defaultValue={about}
          className={`${inputClass} mt-2`}
        />
        {error("about") ? (
          <span className="mt-1 block font-medium text-rose">
            {error("about")}
          </span>
        ) : null}
      </label>
      <button type="submit" className={buttonClass} disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
