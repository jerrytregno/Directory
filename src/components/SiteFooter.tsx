import Link from "next/link";
import { Logo } from "@/components/Logo";

const directory = [
  { href: "/categories", label: "Categories" },
  { href: "/submit", label: "Submit a listing" },
  { href: "/best-saas-directories", label: "Best SaaS directories" },
  { href: "/articles", label: "Articles" },
  { href: "/pricing", label: "Pricing" },
];

const ownerDirectory = [
  { href: "/categories", label: "Categories" },
  { href: "/admin/submit", label: "Submit a listing" },
  { href: "/best-saas-directories", label: "Best SaaS directories" },
  { href: "/articles", label: "Articles" },
  { href: "/pricing", label: "Pricing" },
];

const account = [
  { href: "/signup", label: "Create an account" },
  { href: "/login", label: "Log in" },
  { href: "/forgot-password", label: "Reset password" },
];

export function SiteFooter({ owner = false }: { owner?: boolean }) {
  const links = owner ? ownerDirectory : directory;
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
            A reviewed directory of AI tools, software, startups, and
            businesses. Public listings appear after editorial review.
          </p>
        </div>
        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Directory
          </h2>
          <ul className="mt-3 space-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-ink transition hover:text-pine"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            Account
          </h2>
          <ul className="mt-3 space-y-2">
            {account.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-ink transition hover:text-pine"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto flex w-full max-w-6xl items-center justify-end px-4 py-4 text-xs text-muted sm:px-6">
          <a
            href="https://www.blazly.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted transition hover:text-ink"
          >
            <img
              src="/blazly-logo.png"
              alt=""
              width={16}
              height={16}
              className="h-4 w-4 rounded-sm object-cover"
            />
            Powered by <span className="font-semibold text-ink">Blazly</span>
          </a>
        </p>
      </div>
    </footer>
  );
}
