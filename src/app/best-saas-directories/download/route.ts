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

  const file = new Uint8Array(directoryWorkbook());
  return new Response(file, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="best-saas-directories.xlsx"',
      "Content-Length": String(file.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
