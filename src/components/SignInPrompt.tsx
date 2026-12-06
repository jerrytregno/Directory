"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { cancelGooglePrompt, startGoogleSignIn } from "@/components/GoogleAuthButton";
import type { FirebaseWebConfig } from "@/lib/firebase-config";

const dismissedKey = "blazly-signin-prompt";

export function SignInPrompt({ config, signedIn }: { config: FirebaseWebConfig; signedIn: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (signedIn || pathname.startsWith("/login") || pathname.startsWith("/signup")) {
      setOpen(false);
      return;
    }
    if (sessionStorage.getItem(dismissedKey) === "dismissed") return;
    setOpen(true);
  }, [pathname, signedIn]);

  function dismiss() {
    cancelGooglePrompt();
    sessionStorage.setItem(dismissedKey, "dismissed");
    setPending(false);
    setOpen(false);
  }

  function finishSignUp() {
    sessionStorage.setItem(dismissedKey, "dismissed");
    setPending(false);
    setOpen(false);
  }

  async function signUpWithGoogle() {
    setError("");
    setPending(true);
    try {
      const message = await startGoogleSignIn(config, pathname || "/");
      if (message) {
        setError(message);
        return;
      }
      finishSignUp();
    } catch (caught) {
      if (caught && typeof caught === "object" && "digest" in caught && String(caught.digest).startsWith("NEXT_REDIRECT")) {
        finishSignUp();
        throw caught;
      }
      const code = caught && typeof caught === "object" && "code" in caught ? String(caught.code) : "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
      if (code === "auth/popup-blocked") setError("The browser blocked the sign-in window. Allow pop-ups for this site, then try again.");
      else setError("Could not open Google. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (signedIn || !open) return null;

  return createPortal(
    <>
      {pending ? null : (
        <div role="dialog" aria-labelledby="sign-in-prompt-title" className="fixed bottom-5 right-5 z-[70] w-[min(100%-2.5rem,22rem)] overflow-hidden rounded-2xl border border-[#d7e6fb] bg-white shadow-[0_18px_50px_rgba(67,56,202,0.16)]">
          <div className="h-1.5 bg-gradient-to-r from-[#4285F4] via-pine to-[#34A853]" />
          <div className="p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mist">
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z" />
                  <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.02-3.7H.96v2.33A9 9 0 0 0 9 18Z" />
                  <path fill="#FBBC05" d="M3.98 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.3-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.05l3.02-2.33Z" />
                  <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.02 2.33C4.68 5.16 6.66 3.58 9 3.58Z" />
                </svg>
              </span>
              <div className="min-w-0">
                <p id="sign-in-prompt-title" className="text-sm font-semibold text-ink">
                  Sign in
                </p>
                <p className="mt-1 text-sm leading-5 text-muted">Continue with Google to create your free account.</p>
              </div>
            </div>
            {error ? <p className="mt-3 text-sm text-rose">{error}</p> : null}
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                className="inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold text-muted hover:bg-sand hover:text-ink"
                onClick={dismiss}
              >
                Not now
              </button>
              <button
                type="button"
                className="inline-flex h-9 items-center rounded-full bg-pine px-4 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(99,91,255,0.28)] hover:bg-pine-dark"
                onClick={signUpWithGoogle}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
      {pending ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-[#0b1220]/45 p-4">
          <div role="dialog" aria-labelledby="google-signup-title" className="w-full max-w-sm overflow-hidden rounded-3xl border border-[#d7e6fb] bg-white shadow-[0_24px_80px_rgba(15,23,42,0.28)]">
            <div className="h-1.5 bg-gradient-to-r from-[#4285F4] via-pine to-[#34A853]" />
            <div className="p-5">
              <p id="google-signup-title" className="text-base font-semibold text-ink">
                Sign up with Google
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Choose your Google account in the window that opened. Your free account is created here when you continue.
              </p>
              {error ? <p className="mt-3 text-sm text-rose">{error}</p> : null}
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  className="inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold text-muted hover:bg-sand hover:text-ink"
                  onClick={() => {
                    cancelGooglePrompt();
                    setPending(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>,
    document.body,
  );
}
