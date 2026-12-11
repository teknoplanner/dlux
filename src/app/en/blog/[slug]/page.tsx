import { isThinEn } from "@/data/articles/types";
import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { articles, getArticleBySlug } from "@/data/articles";
import { developer } from "@/data/apps";
import { seoTitle, seoDescription } from "@/lib/seo";
import { ArticleView } from "@/components/blog/ArticleView";

interface PageProps {
  params: {
    slug: string;
  };
}

// Old /en/blog/ URLs used the Indonesian slug; Google still has them, so each gets a redirect stub.
export function generateStaticParams() {
  const slugs = new Set(articles.flatMap((a) => [a.slugEn, a.slug]));
  return Array.from(slugs, (slug) => ({ slug }));
}

const isLegacy = (article: { slugEn: string }, slug: string) => slug !== article.slugEn;

export function generateMetadata({ params }: PageProps): Metadata {
  const article = getArticleBySlug(params.slug);
  if (!article) return { title: "Article Not Found" };
  if (isLegacy(article, params.slug)) {
    return { title: article.titleEn, alternates: { canonical: `${developer.website}/en/blog/${article.slugEn}/` } };
  }

  const ogImageUrl = article.coverImage.startsWith("http")
    ? article.coverImage
    : `${developer.website}${article.coverImage.startsWith("/") ? "" : "/"}${article.coverImage}`;

  return {
    title: { absolute: `${seoTitle(article.metaTitleEn)} | D Lucky X` },
    description: seoDescription(article.metaDescriptionEn),
    keywords: article.keywordsEn,
    robots: article.noindex || isThinEn(article) ? { index: false, follow: true } : undefined,
    alternates: {
      canonical: `${developer.website}/en/blog/${article.slugEn}/`,
      languages: {
        "x-default": `${developer.website}/blog/${article.slug}/`,
        en: `${developer.website}/en/blog/${article.slugEn}/`,
        id: `${developer.website}/blog/${article.slug}/`,
      },
    },
    openGraph: {
      title: article.metaTitleEn,
      description: seoDescription(article.metaDescriptionEn),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: article.titleEn,
        },
      ],
      type: "article",
      publishedTime: article.publishedDate,
      authors: [article.author],
    },
    twitter: {
      card: "summary_large_image",
      title: article.metaTitleEn,
      description: seoDescription(article.metaDescriptionEn),
      images: [ogImageUrl],
    },
  };
}

export default function Page({ params }: PageProps) {
  const article = getArticleBySlug(params.slug);
  if (!article) notFound();
  if (isLegacy(article, params.slug)) {
    const to = `/en/blog/${article.slugEn}/`;
    return (
      <div className="max-w-xl mx-auto px-4 pt-32 pb-24">
        <meta httpEquiv="refresh" content={`0;url=${to}`} />
        <p>
          This article moved to <a href={to} className="font-bold text-emerald-800 underline">{article.titleEn}</a>.
        </p>
      </div>
    );
  }
  return <ArticleView article={article} lang="en" />;
}
