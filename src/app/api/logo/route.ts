import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findWebsiteLogo } from "@/lib/scrape-site";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in before fetching a logo." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { url?: string } | null;
  const url = body?.url?.trim() || "";
  if (!url) return NextResponse.json({ error: "Enter a website URL so we can fetch the logo." }, { status: 400 });

  const found = await findWebsiteLogo(url);
  if ("error" in found) return NextResponse.json({ error: found.error }, { status: 400 });
  return NextResponse.json({ logoUrl: found.logoUrl });
}
