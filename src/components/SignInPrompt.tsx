"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { startGoogleSignIn } from "@/components/GoogleAuthButton";
import type { FirebaseWebConfig } from "@/lib/firebase-config";

const dismissedKey = "blazly-signin-prompt";

export function SignInPrompt({ config }: { config: FirebaseWebConfig }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (pathname.startsWith("/login") || pathname.startsWith("/signup")) {
      setOpen(false);
      return;
    }
    if (sessionStorage.getItem(dismissedKey) === "dismissed") return;
    setOpen(true);
  }, [pathname]);

  async function signUpWithGoogle() {
    setError("");
    setPending(true);
    try {
      const message = await startGoogleSignIn(config, pathname || "/");
      if (message) setError(message);
    } catch (caught) {
      if (caught && typeof caught === "object" && "digest" in caught && String(caught.digest).startsWith("NEXT_REDIRECT")) {
        throw caught;
      }
      const code = caught && typeof caught === "object" && "code" in caught ? String(caught.code) : "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      if (code === "auth/popup-blocked") setError("Allow pop-ups for this site, then try again.");
      else setError("Could not open Google. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (!open) return null;

  return createPortal(
    <div role="dialog" aria-labelledby="sign-in-prompt-title" className="fixed bottom-4 left-4 z-[70] w-[min(100%-2rem,20rem)] rounded-2xl border border-line bg-white p-4 shadow-[0_18px_40px_rgba(17,24,39,0.16)]">
      <p id="sign-in-prompt-title" className="text-sm font-semibold text-ink">
        Sign in
      </p>
      <p className="mt-1 text-sm leading-5 text-muted">Continue with Google to create your free account.</p>
      {error ? <p className="mt-2 text-sm text-rose">{error}</p> : null}
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-sand"
          onClick={() => {
            sessionStorage.setItem(dismissedKey, "dismissed");
            setOpen(false);
          }}
        >
          Not now
        </button>
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark disabled:opacity-60"
          disabled={pending}
          onClick={signUpWithGoogle}
        >
          {pending ? "Opening Google..." : "OK"}
        </button>
      </div>
    </div>,
    document.body,
  );
}
