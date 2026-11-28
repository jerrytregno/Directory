import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center" aria-label="SaaSListingHub">
      <img src="/saaslistinghub-logo.png" alt="" width={560} height={120} className="h-10 w-auto sm:h-12" />
    </Link>
  );
}
