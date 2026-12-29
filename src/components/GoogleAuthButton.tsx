"use client";

import { useEffect, useState } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  type Auth,
  type User,
} from "firebase/auth";
import { completeGoogleLogin } from "@/lib/actions/auth";
import type { FirebaseWebConfig } from "@/lib/firebase-config";
import { Notice } from "@/components/Notice";
import { buttonSecondaryClass } from "@/lib/styles";

function googleMessage(code: string) {
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  )
    return "";
  if (code === "auth/popup-blocked")
    return "The browser blocked the sign-in window. Allow pop-ups for this site, then try again.";
  if (code === "auth/operation-not-allowed")
    return "Google sign-in is not enabled for this project yet.";
  if (code === "auth/unauthorized-domain")
    return "Add this site as an authorized domain in Firebase Authentication.";
  if (code === "auth/account-exists-with-different-credential") {
    return "An account with this email already exists. Log in with email and password.";
  }
  return "Could not sign in with Google. Try again in a moment.";
}

function authApp(config: FirebaseWebConfig) {
  return (
    getApps().find((item) => item.name === "blazly-auth") ??
    initializeApp(config, "blazly-auth")
  );
}

async function publishSession(user: User, nextPath: string) {
  const token = await user.getIdTokenResult();
  const expiresIn = Math.max(
    60,
    Math.floor((new Date(token.expirationTime).getTime() - Date.now()) / 1000),
  );
  const state = await completeGoogleLogin({
    idToken: token.token,
    refreshToken: user.refreshToken,
    expiresIn,
    next: nextPath,
  });
  return state?.error || "";
}

type PopupHandoff = {
  popup: Window;
  handedOff: boolean;
  restore: () => void;
};

let popupHandoff: PopupHandoff | null = null;
const windowModeKey = "blazly-google-window";

function isAuthUrl(href: string) {
  return /firebaseapp\.com|web\.app|googleapis\.com|accounts\.google\.com|\/__\/auth\//.test(
    href,
  );
}

function usableWindow(win: Window | null): win is Window {
  return Boolean(win && !win.closed);
}

function openSignInWindow() {
  const width = 480;
  const height = 640;
  const left = Math.round(
    Math.max(window.screenX + (window.outerWidth - width) / 2, 0),
  );
  const top = Math.round(
    Math.max(window.screenY + (window.outerHeight - height) / 2, 0),
  );
  const features = `popup=yes,width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`;
  const popupsAllowed = sessionStorage.getItem(windowModeKey) !== "tab";
  if (popupsAllowed) {
    const popup = window.open("about:blank", "blazly-google-signin", features);
    if (usableWindow(popup)) {
      sessionStorage.setItem(windowModeKey, "popup");
      return popup;
    }
  }
  const tab = window.open("about:blank", "blazly-google-tab");
  if (usableWindow(tab)) {
    sessionStorage.setItem(windowModeKey, "tab");
    return tab;
  }
  const link = document.createElement("a");
  link.href = "about:blank";
  link.target = "blazly-google-tab";
  link.rel = "opener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  const named = window.open("", "blazly-google-tab");
  if (usableWindow(named)) {
    sessionStorage.setItem(windowModeKey, "tab");
    return named;
  }
  return null;
}

function armAuthPopup() {
  if (popupHandoff && !popupHandoff.popup.closed) return;
  // Open during the click so Chrome keeps it a popup. If pop-ups are blocked,
  // open a normal tab instead and send Google's sign-in page there.
  const popup = openSignInWindow();
  if (!popup) return;

  const nativeOpen = window.open.bind(window);
  const handoff: PopupHandoff = {
    popup,
    handedOff: false,
    restore: () => {
      window.open = nativeOpen;
    },
  };
  popupHandoff = handoff;
  window.open = (
    url?: string | URL,
    target?: string,
    windowFeatures?: string,
  ) => {
    const href = url == null ? "" : String(url);
    if (!href || href === "about:blank" || !isAuthUrl(href))
      return nativeOpen(href, target, windowFeatures);
    handoff.handedOff = true;
    handoff.restore();
    try {
      popup.location.replace(href);
    } catch {
      try {
        popup.location.href = href;
      } catch {
        const opened = nativeOpen(href, "_blank");
        if (usableWindow(opened)) {
          handoff.popup = opened;
          return opened;
        }
      }
    }
    try {
      popup.focus();
    } catch {
      /* The popup is already in front. */
    }
    return popup;
  };
}

function releaseUnusedAuthPopup() {
  const handoff = popupHandoff;
  if (!handoff) return;
  popupHandoff = null;
  handoff.restore();
  try {
    if (!handoff.popup.closed) handoff.popup.close();
  } catch {
    /* The popup was already closed. */
  }
}

export function cancelGooglePrompt() {
  const handoff = popupHandoff;
  if (!handoff) return;
  popupHandoff = null;
  handoff.restore();
  try {
    handoff.popup.close();
  } catch {
    /* The popup was already closed. */
  }
}

function watchNextUser(auth: Auth) {
  let unsubscribe = () => {};
  const user = new Promise<User>((resolve) => {
    let first = true;
    unsubscribe = onAuthStateChanged(auth, (next) => {
      if (first) {
        first = false;
        return;
      }
      if (!next) return;
      resolve(next);
    });
  });
  return { user, stop: () => unsubscribe() };
}

async function completeWithPopup(config: FirebaseWebConfig, nextPath: string) {
  const auth = getAuth(authApp(config));
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const nextUser = watchNextUser(auth);
  try {
    const user = await Promise.race([
      signInWithPopup(auth, provider).then((result) => result.user),
      nextUser.user,
    ]);
    return publishSession(user, nextPath);
  } finally {
    nextUser.stop();
  }
}

export async function startGoogleSignIn(
  config: FirebaseWebConfig,
  nextPath: string,
) {
  armAuthPopup();
  try {
    return await completeWithPopup(config, nextPath);
  } finally {
    releaseUnusedAuthPopup();
  }
}

export function GoogleAuthButton({
  config,
  nextPath,
}: {
  config: FirebaseWebConfig;
  nextPath: string;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  async function signInWithGoogle() {
    setError("");
    setPending(true);
    try {
      const message = await startGoogleSignIn(config, nextPath);
      if (message) setError(message);
    } catch (caught) {
      if (
        caught &&
        typeof caught === "object" &&
        "digest" in caught &&
        String(caught.digest).startsWith("NEXT_REDIRECT")
      ) {
        throw caught;
      }
      const code =
        caught && typeof caught === "object" && "code" in caught
          ? String(caught.code)
          : "";
      const message = googleMessage(code);
      if (message) setError(message);
    } finally {
      setPending(false);
    }
  }

  if (!ready) {
    return <div className="h-[4.75rem]" aria-hidden="true" />;
  }

  return (
    <div className="space-y-4">
      {error ? <Notice tone="error">{error}</Notice> : null}
      <button
        type="button"
        className={`${buttonSecondaryClass} w-full gap-3`}
        disabled={pending}
        onClick={signInWithGoogle}
        suppressHydrationWarning
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
          />
          <path
            fill="#34A853"
            d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.02-3.7H.96v2.33A9 9 0 0 0 9 18Z"
          />
          <path
            fill="#FBBC05"
            d="M3.98 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.3-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.05l3.02-2.33Z"
          />
          <path
            fill="#EA4335"
            d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.02 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
          />
        </svg>
        {pending ? "Connecting to Google..." : "Continue with Google"}
      </button>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          or
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
