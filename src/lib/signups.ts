export type SignupRecord = {
  id: string;
  name: string;
  email: string;
  providers: string[];
  providerKeys: string[];
  emailVerified: boolean;
  disabled: boolean;
  createdAt: string;
  lastSignInAt: string;
};

const PROVIDER_LABELS: Record<string, string> = {
  "google.com": "Google",
  password: "Email",
  "facebook.com": "Facebook",
  "github.com": "GitHub",
  "apple.com": "Apple",
  phone: "Phone",
};

const CACHE_MS = 30_000;

let cache: { at: number; users: SignupRecord[] } | null = null;

function providerLabel(id: string) {
  return PROVIDER_LABELS[id] ?? id;
}

export async function listSignups() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.users;

  const { getAdminAuth } = await import("@/lib/firebase-admin");
  const auth = getAdminAuth();
  const users: SignupRecord[] = [];
  let pageToken: string | undefined;

  do {
    const page = await auth.listUsers(1000, pageToken);
    for (const user of page.users) {
      const providerKeys = user.providerData.map((provider) => provider.providerId);
      const email = user.email ?? user.providerData.find((provider) => provider.email)?.email ?? "";
      users.push({
        id: user.uid,
        name: user.displayName || email.split("@")[0] || "Account",
        email,
        providers: providerKeys.length ? providerKeys.map(providerLabel) : ["Unknown"],
        providerKeys,
        emailVerified: user.emailVerified,
        disabled: user.disabled,
        createdAt: user.metadata.creationTime ?? "",
        lastSignInAt: user.metadata.lastSignInTime ?? "",
      });
    }
    pageToken = page.pageToken;
  } while (pageToken);

  users.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  cache = { at: Date.now(), users };
  return users;
}
