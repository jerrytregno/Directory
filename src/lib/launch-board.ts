import { cookies } from "next/headers";
import { collection, getDocs, query, where } from "firebase/firestore";
import { weekLaunches, type DevLaunch } from "@/data/devhunt-home";
import { getPublicDb } from "@/lib/firebase-db";
import { listListings, type ListingRecord } from "@/lib/store";
import { displayViews } from "@/lib/display-views";
import { domainFromUrl } from "@/lib/utils";

export type RankedLaunch = DevLaunch & { id: string; slug?: string };

const HIDDEN_OWNERS = new Set(["admin@blazly.com", "submit.preview.blazly@gmail.com"]);

type Scored = RankedLaunch & { source: "board" | "submission"; submittedAt: number };

function boardId(domain: string) {
  return `board:${domain.toLowerCase()}`;
}

export function listingVoteId(id: string) {
  return `listing:${id}`;
}

export function baselineVotes(id: string) {
  if (id.startsWith("board:")) {
    const domain = id.slice("board:".length);
    return weekLaunches.find((item) => item.domain.toLowerCase() === domain)?.votes ?? 0;
  }
  return 0;
}

function rank(items: Scored[]) {
  const submissions = items
    .filter((item) => item.source === "submission")
    .sort((a, b) => b.submittedAt - a.submittedAt || b.votes - a.votes);
  const board = items
    .filter((item) => item.source === "board")
    .sort((a, b) => b.votes - a.votes);
  return [...submissions, ...board].map((item, index) => ({ ...item, rank: index + 1 }));
}

function addSubmission(board: Scored[], item: Omit<Scored, "rank" | "votes" | "source"> & { votes?: number }) {
  const domain = item.domain.toLowerCase();
  if (!domain) return;
  const boardIndex = board.findIndex((entry) => entry.source === "board" && entry.domain.toLowerCase() === domain);
  if (boardIndex >= 0) board.splice(boardIndex, 1);
  const existing = board.findIndex(
    (entry) => entry.source === "submission" && (entry.slug === item.slug || entry.domain.toLowerCase() === domain),
  );
  const next: Scored = { ...item, rank: 0, votes: item.votes ?? 0, source: "submission" };
  if (existing >= 0) {
    if (next.submittedAt >= board[existing].submittedAt) board[existing] = next;
    return;
  }
  board.push(next);
}

function fromListing(listing: ListingRecord): Omit<Scored, "rank" | "votes" | "source"> | null {
  if (HIDDEN_OWNERS.has(listing.ownerEmail.toLowerCase())) return null;
  if (listing.websiteKey.endsWith(".example")) return null;
  const domain = (listing.websiteKey || domainFromUrl(listing.websiteUrl)).toLowerCase();
  if (!domain) return null;
  const tags = listing.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  return {
    id: listingVoteId(listing.id),
    name: listing.name,
    slogan: listing.tagline || listing.shortDescription,
    logo: listing.logoUrl || "",
    url: listing.websiteUrl,
    domain,
    views: listing.viewCount,
    today: 0,
    pricing: listing.pricingModel,
    tags,
    slug: listing.slug,
    submittedAt: listing.createdAt.getTime(),
  };
}

export async function loadLaunchBoard() {
  const visitorId = (await cookies()).get("blazly_voter")?.value ?? "";
  const board: Scored[] = weekLaunches.map((item) => ({
    ...item,
    id: boardId(item.domain),
    source: "board",
    submittedAt: 0,
  }));
  let stored = new Map<string, number>();
  let votedIds: string[] = [];

  try {
    const db = getPublicDb();
    const [approved, voteSnap, voterSnap] = await Promise.all([
      listListings(db, { status: "approved" }),
      getDocs(collection(db, "launchVotes")),
      visitorId
        ? getDocs(query(collection(db, "launchVoters"), where("visitor", "==", visitorId)))
        : Promise.resolve(null),
    ]);
    stored = new Map(
      voteSnap.docs.map((item) => {
        const votes = item.data().votes;
        return [item.id, typeof votes === "number" ? votes : 0] as const;
      }),
    );
    votedIds = voterSnap ? voterSnap.docs.map((item) => String(item.data().key ?? "")) : [];

    for (const listing of approved) {
      const item = fromListing(listing);
      if (item) addSubmission(board, item);
    }
  } catch {
    stored = new Map();
    votedIds = [];
  }

  const scored = board.map((item) => ({
    ...item,
    views: displayViews(item.views, item.submittedAt, item.id),
    votes: stored.has(item.id) ? stored.get(item.id)! : item.votes,
  }));

  return { launches: rank(scored), votedIds };
}
