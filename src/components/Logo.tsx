import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex min-w-0 items-center" aria-label="SaaSListingHub">
      <img
        src="/saaslistinghub-logo.png"
        alt=""
        width={560}
        height={120}
        className="h-8 w-auto max-w-[7.5rem] object-contain object-left sm:h-10 sm:max-w-none"
      />
    </Link>
  );
}
