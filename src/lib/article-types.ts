export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

export type ArticleSection = {
  id: string;
  heading: string;
  blocks: ArticleBlock[];
};

export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string;
  dateShort: string;
  minutes: number;
  author: string;
  role: string;
  tldr: string;
  takeaways: string[];
  sections: ArticleSection[];
};

export function sectionsFrom(markdown: string): ArticleSection[] {
  const sections: ArticleSection[] = [];
  let current: ArticleSection | null = null;
  const used = new Map<string, number>();

  function slugify(heading: string) {
    const base = heading
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  for (const raw of markdown.trim().split(/\n\n+/)) {
    const block = raw.trim();
    if (!block) continue;
    if (block.startsWith("## ")) {
      const heading = block.slice(3).trim();
      current = { id: slugify(heading), heading, blocks: [] };
      sections.push(current);
      continue;
    }
    if (!current) continue;
    if (block.startsWith("### ")) {
      current.blocks.push({ type: "h3", text: block.slice(4).trim() });
    } else if (block.split("\n").every((line) => line.startsWith("- "))) {
      current.blocks.push({ type: "ul", items: block.split("\n").map((line) => line.slice(2).trim()) });
    } else if (block.split("\n").every((line) => /^\d+\. /.test(line))) {
      current.blocks.push({ type: "ol", items: block.split("\n").map((line) => line.replace(/^\d+\. /, "").trim()) });
    } else {
      current.blocks.push({ type: "p", text: block.replace(/\s*\n\s*/g, " ") });
    }
  }
  return sections;
}

export function wordsIn(article: Pick<Article, "tldr" | "takeaways" | "sections">) {
  const parts = [article.tldr, ...article.takeaways];
  for (const section of article.sections) {
    parts.push(section.heading);
    for (const block of section.blocks) {
      if (block.type === "p" || block.type === "h3") parts.push(block.text);
      else parts.push(...block.items);
    }
  }
  return parts.join(" ").trim().split(/\s+/).filter(Boolean).length;
}
