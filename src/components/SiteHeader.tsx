"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/Logo";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { logout } from "@/lib/actions/auth";

type HeaderUser = {
  name: string;
  email: string;
  role: "user" | "admin";
} | null;

function ProfileMenu({ user }: { user: NonNullable<HeaderUser> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!confirming) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setConfirming(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirming]);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!panel.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={panel}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${user.email} profile`}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-line bg-white py-1 pl-1 pr-1 lg:pr-3"
      >
        <ProfileAvatar name={user.name} />
        <span className="hidden min-w-0 max-w-[14rem] truncate text-left text-xs font-medium text-ink lg:inline">
          {user.email}
        </span>
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-11 z-50 w-max min-w-72 max-w-[22rem] overflow-hidden rounded-md border border-line bg-white shadow-[0_12px_32px_rgba(18,32,51,0.12)]"
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <ProfileAvatar name={user.name} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">
                {user.name}
              </span>
              <span className="block break-all text-xs text-muted">
                {user.email}
              </span>
            </span>
          </div>
          <Link
            href="/profile"
            role="menuitem"
            className="flex items-center gap-3 border-t border-line px-4 py-3 text-sm font-medium text-ink hover:bg-sand"
            onClick={() => setOpen(false)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="3.2" />
              <path
                d="M5 19.2c1.4-3 3.8-4.4 7-4.4s5.6 1.4 7 4.4"
                strokeLinecap="round"
              />
            </svg>
            Profile
          </Link>
          <Link
            href="/submitted-tools"
            role="menuitem"
            className="flex items-center gap-3 border-t border-line px-4 py-3 text-sm font-medium text-ink hover:bg-sand"
            onClick={() => setOpen(false)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
              <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
              <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
              <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
            </svg>
            Submitted tools
          </Link>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-3 border-t border-line px-4 py-3 text-left text-sm font-medium text-ink hover:bg-sand"
            onClick={() => {
              setOpen(false);
              setConfirming(true);
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                d="M10 7V5.5A1.5 1.5 0 0 1 11.5 4h7A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 10 18.5V17"
                strokeLinecap="round"
              />
              <path
                d="M4 12h10M11 9l3 3-3 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Sign out
          </button>
        </div>
      ) : null}
      {confirming
        ? createPortal(
            <div
              className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111827]/45 px-4"
              role="presentation"
              onMouseDown={() => setConfirming(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="sign-out-title"
                className="w-full max-w-sm rounded-md border border-line bg-white p-6 shadow-[0_16px_40px_rgba(18,32,51,0.16)]"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <p
                  id="sign-out-title"
                  className="text-center text-base font-semibold text-ink"
                >
                  Are you sure you want to sign out?
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    className="inline-flex h-10 items-center rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-sand"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </button>
                  <form action={logout}>
                    <button
                      type="submit"
                      className="inline-flex h-10 items-center rounded-md bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export function SiteHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/", label: "Directory" },
    { href: "/categories", label: "Categories" },
    {
      href: user?.role === "admin" ? "/admin/submit" : "/submit",
      label: "Submit a listing",
    },
    { href: "/best-saas-directories", label: "Best SaaS directories" },
    { href: "/articles", label: "Articles" },
    { href: "/pricing", label: "Pricing" },
  ];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="relative mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => {
            const href =
              link.href === "/submit" && !user
                ? "/signup?next=/submit"
                : link.href;
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={href}
                className={`border-b-2 px-3 py-5 text-sm font-medium transition ${
                  active
                    ? "border-pine text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-white lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="flex w-4 flex-col gap-1">
              <span className="h-0.5 w-full bg-ink" />
              <span className="h-0.5 w-full bg-ink" />
              <span className="h-0.5 w-full bg-ink" />
            </span>
          </button>
          {user ? (
            <ProfileMenu user={user} />
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-md px-3 text-sm font-semibold text-ink hover:bg-sand"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-9 items-center rounded-md bg-pine px-3 text-sm font-semibold text-white hover:bg-pine-dark"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
      {open ? (
        <div className="border-t border-line bg-white px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col">
            {links.map((link) => {
              const href =
                link.href === "/submit" && !user
                  ? "/signup?next=/submit"
                  : link.href;
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={href}
                  className={`px-2 py-2.5 text-sm font-medium ${active ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </header>
  );
}
