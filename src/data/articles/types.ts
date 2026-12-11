export interface ArticleSection {
  id: string;
  title: string;
  content: string[];
  bulletPoints?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
  tipBox?: {
    title: string;
    text: string;
    type?: "tip" | "highlight" | "warning";
  };
}

export interface ArticleItem {
  slug: string;       // Indonesian slug (for /blog/[slug]/)
  slugEn: string;     // English slug (for /en/blog/[slug]/)
  targetAppSlug: string;
  category: "productivity" | "gaming" | "education" | "finance" | "lifestyle";
  publishedDate: string;
  coverImage: string;
  author: string;
  affiliateProductIds?: string[];
  affiliateCategory?: "gaming" | "kids" | "productivity";

  // Indonesian Version
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  readTime: string;
  sections: ArticleSection[];
  faq: { q: string; a: string }[];

  // English Version (For International / Non-ID Visitors)
  titleEn: string;
  metaTitleEn: string;
  metaDescriptionEn: string;
  keywordsEn: string[];
  readTimeEn: string;
  englishSummary: string;
  sectionsEn: ArticleSection[];
  faqEn: { q: string; a: string }[];
  // Older templated posts kept live for their URLs but hidden from search until rewritten.
  noindex?: boolean;
}

// Articles much shorter than a real guide stay live but are kept out of search (and out of the AdSense review) until
// rewritten. shortcut: length is a rough proxy for quality; review the list by hand when rewriting.
export const THIN_ID_CHARS = 2500;
export const THIN_EN_CHARS = 2000;
const bodyChars = (secs: ArticleSection[] = []) =>
  secs.reduce((n, x) => n + x.content.join(" ").length + (x.bulletPoints || []).join(" ").length + (x.table ? x.table.rows.flat().join(" ").length : 0), 0);
export const isThinId = (a: Pick<ArticleItem, "sections">) => bodyChars(a.sections) < THIN_ID_CHARS;
export const isThinEn = (a: Pick<ArticleItem, "sectionsEn">) => bodyChars(a.sectionsEn) < THIN_EN_CHARS;
