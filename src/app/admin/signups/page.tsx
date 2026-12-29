import type { Metadata } from "next";
import { Pagination } from "@/components/Pagination";
import { signupsAdminUnlocked } from "@/lib/actions/signups-admin";
import type { SignupRecord } from "@/lib/signups";
import { buttonClass, inputClass } from "@/lib/styles";
import { formatDate, listingPath, parsePage } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Signups",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PAGE_SIZE = 25;

function matchesQuery(user: SignupRecord, query: string) {
  return `${user.name} ${user.email}`.toLowerCase().includes(query);
}

function matchesProvider(user: SignupRecord, provider: string) {
  if (!provider) return true;
  return user.providerKeys.includes(provider);
}

export default async function AdminSignupsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; provider?: string; page?: string }>;
}) {
  if (!(await signupsAdminUnlocked())) return null;
  const params = await searchParams;
  const query = params.q?.trim().toLowerCase() ?? "";
  const provider =
    params.provider === "google.com" || params.provider === "password"
      ? params.provider
      : "";

  let loadError = "";
  let signups: SignupRecord[] = [];
  try {
    const { listSignups } = await import("@/lib/signups");
    signups = await listSignups();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load signups.";
    loadError =
      /PRIVATE KEY|FIREBASE_SERVICE_ACCOUNT|firebase-admin|Cannot find module/i.test(
        message,
      )
        ? "Signups could not be loaded. Add FIREBASE_SERVICE_ACCOUNT to the hosting environment."
        : message;
  }

  const filtered = signups.filter(
    (user) =>
      matchesProvider(user, provider) && (!query || matchesQuery(user, query)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(parsePage(params.page), pages);
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const googleCount = signups.filter((user) =>
    user.providerKeys.includes("google.com"),
  ).length;
  const emailCount = signups.filter((user) =>
    user.providerKeys.includes("password"),
  ).length;

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Signups</h1>
      <p className="mt-2 text-sm text-muted">
        Firebase Authentication accounts for SaaSListingHub.
      </p>
      {loadError ? (
        <p className="mt-4 rounded-md border border-rose/30 bg-white px-5 py-4 text-sm text-rose">
          {loadError}
        </p>
      ) : null}

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-line bg-white px-5 py-4">
          <dt className="text-sm text-muted">Accounts</dt>
          <dd className="mt-1 text-2xl font-semibold">
            {signups.length.toLocaleString()}
          </dd>
        </div>
        <div className="rounded-md border border-line bg-white px-5 py-4">
          <dt className="text-sm text-muted">Google</dt>
          <dd className="mt-1 text-2xl font-semibold">
            {googleCount.toLocaleString()}
          </dd>
        </div>
        <div className="rounded-md border border-line bg-white px-5 py-4">
          <dt className="text-sm text-muted">Email</dt>
          <dd className="mt-1 text-2xl font-semibold">
            {emailCount.toLocaleString()}
          </dd>
        </div>
      </dl>

      <form
        action="/admin/signups"
        className="mt-6 grid gap-3 rounded-md border border-line bg-white p-4 md:grid-cols-[1fr_180px_auto]"
      >
        <input
          className={inputClass}
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Search name or email"
          aria-label="Search signups"
        />
        <select
          className={inputClass}
          name="provider"
          defaultValue={provider}
          aria-label="Sign-in method"
        >
          <option value="">All methods</option>
          <option value="google.com">Google</option>
          <option value="password">Email</option>
        </select>
        <button className={buttonClass} type="submit">
          Search
        </button>
      </form>

      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-md border border-line bg-white">
        {rows.map((user) => (
          <li
            key={user.id}
            className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="font-semibold">{user.name}</p>
              <p className="truncate text-sm text-muted">
                {user.email || "No email"}
              </p>
            </div>
            <div className="text-sm text-muted sm:text-right">
              <p className="font-medium text-ink">
                {user.providers.join(", ")}
                {user.disabled ? " · Disabled" : ""}
                {user.email && !user.emailVerified ? " · Unverified" : ""}
              </p>
              <p>
                {user.createdAt
                  ? `Joined ${formatDate(user.createdAt)}`
                  : "Join date unavailable"}
              </p>
              {user.lastSignInAt ? (
                <p>Last sign-in {formatDate(user.lastSignInAt)}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && !loadError ? (
        <p className="mt-4 text-sm text-muted">
          {query || provider
            ? "No signups match that search."
            : "No signups yet."}
        </p>
      ) : null}
      <Pagination
        pathname="/admin/signups"
        page={page}
        pages={pages}
        params={{
          q: params.q?.trim() || undefined,
          provider: provider || undefined,
        }}
      />
    </div>
  );
}
