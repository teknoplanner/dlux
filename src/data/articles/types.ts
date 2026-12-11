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

// English sections that are much shorter than a real guide are kept live but out of search (and out of AdSense review)
// until rewritten. shortcut: length is a rough proxy for quality; review the list by hand when rewriting.
export const THIN_EN_CHARS = 1600;
export function isThinEn(a: Pick<ArticleItem, "sectionsEn">) {
  const n = (a.sectionsEn || []).reduce((s, x) => s + x.content.join(" ").length + (x.bulletPoints || []).join(" ").length, 0);
  return n < THIN_EN_CHARS;
}
