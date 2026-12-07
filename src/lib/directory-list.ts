import { extraDirectories } from "@/lib/directory-more";
import { buildXlsx, type CellValue } from "@/lib/xlsx-workbook";

export const directoryListPath = "/best-saas-directories";
export const directoryDownloadPath = `${directoryListPath}/download/best-saas-directories.xlsx`;

export type DirectoryRow = {
  name: string;
  url: string;
  dr: number | null;
  listing: string;
  bestFor: string;
  why: string;
};

// Approximate public Ahrefs DR figures. A December 2026 reading is used when one was published.
// SaaSListingHub did not measure these. They change, and a high score is not a followed link.
const source: DirectoryRow[] = [
  {
    name: "G2",
    url: "https://www.g2.com",
    dr: 92,
    listing: "Free profile, paid upgrades",
    bestFor: "B2B buyers comparing software",
    why: "Buyers open G2 before they book a demo. The profile matters once real customers leave reviews. A free profile may not link out to your site.",
  },
  {
    name: "Product Hunt",
    url: "https://www.producthunt.com",
    dr: 92,
    listing: "Free launch",
    bestFor: "A prepared launch day",
    why: "A one-day audience of people who try new products. Use it when the homepage and the first comment are ready. It is a launch, not a category shelf.",
  },
  {
    name: "SourceForge",
    url: "https://sourceforge.net",
    dr: 92,
    listing: "Free project page",
    bestFor: "Software people download or compare",
    why: "An old, heavily linked software catalog. Useful when the product is software a buyer can identify by name, less useful for a vague services pitch.",
  },
  {
    name: "Capterra",
    url: "https://www.capterra.com",
    dr: 91,
    listing: "Free profile, paid clicks",
    bestFor: "Category searches such as best billing software",
    why: "Capterra ranks for a lot of 'best software' searches. The free profile is for being found. The visit button is often a paid click, so do not count it as a free backlink.",
  },
  {
    name: "Hacker News",
    url: "https://news.ycombinator.com",
    dr: 90,
    listing: "Free Show HN post",
    bestFor: "Technical products with something to show",
    why: "A Show HN post can send a sharp, skeptical audience for a day. Post when you can answer questions. A drive-by link gets ignored.",
  },
  {
    name: "SaaSHub",
    url: "https://www.saashub.com",
    dr: 82,
    listing: "Free, reviewed",
    bestFor: "Alternatives and category comparisons",
    why: "People arrive with a competitor or a job in mind. Write who the product is for and what it will not do. A verified listing can carry a followed link.",
  },
  {
    name: "AlternativeTo",
    url: "https://alternativeto.net",
    dr: 81,
    listing: "Free, slow queue",
    bestFor: "People leaving a known product",
    why: "Visitors already want a replacement. Name the products you actually replace. A vague 'all-in-one platform' listing sits next to neighbors that name a workflow.",
  },
  {
    name: "Indie Hackers",
    url: "https://www.indiehackers.com",
    dr: 80,
    listing: "Free product page",
    bestFor: "Founders reading revenue and build stories",
    why: "The useful mention is attached to a specific post, not an empty product card. Stay and answer if you write one.",
  },
  {
    name: "BetaList",
    url: "https://betalist.com",
    dr: 75,
    listing: "Free queue, paid skip",
    bestFor: "Early products and waiting lists",
    why: "Say what the beta actually is. A paid bump is for speed, not for a better product. The free listing is the one that belongs on a backlink list.",
  },
  {
    name: "There's An AI For That",
    url: "https://theresanaiforthat.com",
    dr: 75,
    listing: "Free submission",
    bestFor: "AI tools people search by task",
    why: "Visitors search by the job, not by your brand. Name the task in the first sentence. This is where an AI citation often starts, because the page is already a list of tools for one job.",
  },
  {
    name: "Uneed",
    url: "https://www.uneed.best",
    dr: 75,
    listing: "Free card, paid placement",
    bestFor: "A daily tech launch",
    why: "The free card can live in a category and link to your site. Paid slots are ads. Look at the neighboring cards before you submit.",
  },
  {
    name: "Futurepedia",
    url: "https://www.futurepedia.io",
    dr: 73,
    listing: "Free submission",
    bestFor: "AI tools a non-expert would browse",
    why: "A category page here is the kind of list answer engines quote. Describe the task and the user. A slogan does not give a model anything to cite.",
  },
  {
    name: "DevHunt",
    url: "https://devhunt.org",
    dr: 72,
    listing: "Free launch",
    bestFor: "Tools a developer installs or calls",
    why: "Skip it for a marketing suite. Name the command, the API, or the job in the editor. The audience is technical and impatient with vague copy.",
  },
  {
    name: "Toolify",
    url: "https://www.toolify.ai",
    dr: 70,
    listing: "Free listing",
    bestFor: "AI tool catalogs",
    why: "Another task-based AI catalog. Useful when your category page would make sense to a person comparing five similar tools, and to a model summarizing that category.",
  },
  {
    name: "MicroLaunch",
    url: "https://microlaunch.net",
    dr: 56,
    listing: "Free launch",
    bestFor: "One prepared day with early builders",
    why: "A smaller launch community. It will not replace a directory people browse for months. Use it once, then go back to the sites that stay up.",
  },
  {
    name: "SaaSListingHub",
    url: "https://www.saaslistinghub.com",
    dr: null,
    listing: "Free, reviewed before it is public",
    bestFor: "AI tools, SaaS, software, startups, and other businesses",
    why: "The free directory from Blazly. A listing stays off the public site until it is approved. No DR is shown because this score was not in the December 2026 public snapshots used for the other rows.",
  },
];

const directories = [...source, ...extraDirectories];

if (directories.length !== 100) {
  throw new Error(`The directory workbook must list exactly 100 directories. Found ${directories.length}.`);
}

export const directoryRows = [...directories].sort((a, b) => (b.dr ?? -1) - (a.dr ?? -1) || a.name.localeCompare(b.name));

const notes = [
  "Best SaaS directories. This file lists exactly 100 directories, ranked by approximate Ahrefs Domain Rating.",
  "The DR numbers are rounded public figures. A December 2026 reading is used when one was published. Otherwise the figure is an earlier 2026 public reading. SaaSListingHub did not measure them. Recheck a score before you rely on it. Domain Rating changes, and a high score does not mean the listing link is followed.",
  "Why a directory submission matters. Buyers already compare tools on these sites. A reviewed listing is a public page with your name, the job you do, and a path to your website. That page can send a person who is already shopping, and it can be the page a search engine associates with your product.",
  "Submit where the neighboring products are real and the category matches the buyer. Four accurate listings beat fifty copied ones. Write the user and the job in the first sentence. Match the homepage to that sentence before you open the form.",
  "AI citations. Answer engines and AI overviews quote pages that already list products for a task. A directory page that names your product, the user, and the website gives those systems a sentence they can cite. A homepage full of slogans is harder to quote. A listing does not guarantee a citation. It gives the product a page a model can find.",
  "What not to buy. Skip a service that submits you to dozens of directories for one fee. You lose the logins and the wording. Skip a directory that will not show the live URL. A paid featured slot is advertising. It is separate from being included.",
  "App directories are included only for products that belong there. Submit to the Chrome Web Store, Slack, Zapier, or Make when you ship that kind of app or integration.",
  "SaaSListingHub is the free directory built by Blazly. Submitting does not require a fee. The listing stays pending, and off the public site, until it is approved. No DR is shown because this score was not in the public snapshots used for the other rows.",
];

export function directoryWorkbook() {
  const header = ["Rank", "Directory", "Website", "Approx. Ahrefs DR", "Listing", "Best for", "Why submit"];
  const ranked: CellValue[][] = directoryRows.map((item, index) => [
    index + 1,
    item.name,
    item.url,
    item.dr ?? "Not in source snapshot",
    item.listing,
    item.bestFor,
    item.why,
  ]);

  return buildXlsx([
    {
      name: "Directories",
      header: true,
      freezeHeader: true,
      autoFilter: true,
      widths: [10, 28, 42, 22, 36, 46, 78],
      rows: [header, ...ranked],
    },
    {
      name: "How to use this list",
      header: false,
      freezeHeader: false,
      autoFilter: false,
      widths: [120],
      rows: notes.map((line) => [line]),
    },
  ]);
}
