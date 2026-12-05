import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { saveDirectoryDownload } from "@/lib/directory-downloads";
import { directoryListPath, directoryWorkbook } from "@/lib/directory-list";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) redirect(`${"/signup"}?next=${encodeURIComponent(directoryListPath)}`);

  try {
    await saveDirectoryDownload(session);
  } catch {
    redirect(`${directoryListPath}?error=save`);
  }

  return new Response(directoryWorkbook(), {
    headers: {
      "Content-Type": "application/vnd.ms-excel; charset=utf-8",
      "Content-Disposition": 'attachment; filename="best-saas-directories.xls"',
      "Cache-Control": "no-store",
    },
  });
}
