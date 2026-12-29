import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { directoryDownloadPath, directoryListPath } from "@/lib/directory-list";
import { buttonClass, buttonSecondaryClass } from "@/lib/styles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Best SaaS directories",
  description:
    "Why SaaS directory submissions matter, how they show up in AI citations, and a free Excel list of directories ranked by approximate domain rating.",
  alternates: { canonical: directoryListPath },
};

const reasons = [
  {
    title: "Buyers are already comparing",
    body: "A directory is where someone goes after they know the job and before they know your name. A listing puts the product on that page, with a description and a path to the website.",
  },
  {
    title: "The page can earn a link",
    body: "A real listing can link to your site. Check the live link after approval. Some are followed, some are not, and some only link out after you pay. A click from a buyer still counts when the link is nofollow.",
  },
  {
    title: "AI answers cite lists",
    body: "ChatGPT, Perplexity, Google AI Overviews, and similar tools quote pages that already list products for a task. A clear directory listing gives them a sentence to cite: the product, the user, and the site. A slogan does not.",
  },
];

export default async function BestSaasDirectoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const session = await getSession();
  const signupHref = `/signup?next=${encodeURIComponent(directoryListPath)}`;
  const loginHref = `/login?next=${encodeURIComponent(directoryListPath)}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-pine">
        Free list
      </p>
      <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Best SaaS directories, ranked by DR
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
        A short explanation of why a directory submission is worth doing,
        including backlinks and AI citations, plus an Excel file of directories
        ranked by approximate Ahrefs domain rating.
      </p>

      <section className="mt-8 rounded-md border border-line bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight">
          Download the Excel file
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          The sheet lists exactly 100 directories, with the site, an approximate
          DR, whether a listing is free, who it is for, and why it is worth a
          submission. A second sheet explains how to use the list. Sign up to
          download it. The email is saved on your account and on this download.
        </p>
        {params.error === "save" ? (
          <p className="mt-4 rounded-md border border-rose/30 bg-[#fff1f2] px-4 py-3 text-sm text-rose">
            The file was not sent because the email could not be saved. Try the
            download again in a moment.
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {session ? (
            <a href={directoryDownloadPath} className={buttonClass}>
              Download Excel
            </a>
          ) : (
            <>
              <Link href={signupHref} className={buttonClass}>
                Sign up to download
              </Link>
              <Link href={loginHref} className={buttonSecondaryClass}>
                Log in
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-3xl font-semibold tracking-tight">
          Why a SaaS directory submission matters
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reasons.map((reason) => (
            <article
              key={reason.title}
              className="rounded-md border border-line bg-white p-6"
            >
              <h3 className="text-lg font-bold tracking-tight">
                {reason.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-muted">{reason.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-3xl font-semibold tracking-tight">AI citations</h2>
        <div className="mt-4 space-y-4 text-sm leading-7 text-muted">
          <p>
            People now ask an assistant for a tool the way they used to ask a
            search box. The answer is often pulled from a page that already
            lists products for that job: a category on a directory, an
            alternatives page, or an AI catalog. If your product is named there,
            next to the user and the website, that page can be the citation.
          </p>
          <p>
            This is why the first sentence of a listing matters more than a long
            feature grid. Write the person and the job. “Invoices for freelance
            designers” can be quoted. “The all-in-one platform for modern teams”
            cannot. The same sentence helps a human who is scanning cards.
          </p>
          <p>
            A listing does not guarantee that an assistant will mention you. It
            gives the product a stable public page those systems can find. Keep
            it true when the price, the user, or the workflow changes. A stale
            page is a bad citation.
          </p>
        </div>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-3xl font-semibold tracking-tight">
          How to use the list
        </h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-7 text-muted">
          <li>
            Start with a reviewed directory you can keep accurate.
            SaaSListingHub takes a free listing and keeps it off the public site
            until it is approved.
          </li>
          <li>
            Add one alternatives site if buyers leave a competitor to find you,
            and one launch site only when the homepage is ready for a day of
            attention.
          </li>
          <li>
            Open the live listing after approval and click the link. Confirm it
            lands on the page you described, and see whether the link is
            followed.
          </li>
          <li>
            Skip bulk packages. You will not remember how to fix fifty copied
            descriptions.
          </li>
        </ol>
        <p className="mt-4 text-sm leading-7 text-muted">
          The DR column is a rounded Ahrefs figure reported publicly in early
          December 2026. SaaSListingHub did not measure it. Scores change, and a
          high number does not mean the audience matches your product or that
          the link is followed. SaaSListingHub is in the file without a score,
          because that snapshot did not include it.
        </p>
      </section>
    </div>
  );
}
