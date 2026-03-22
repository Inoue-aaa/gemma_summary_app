import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";
import { createExcerpt, normalizeArticleText } from "@/lib/text/normalize";
import type { ArticleExtractionResult } from "@/lib/types";

const MIN_CONTENT_LENGTH = 200;

export function extractArticleFromHtml(html: string, pageUrl: string): ArticleExtractionResult | null {
  const dom = new JSDOM(html, { url: pageUrl });
  const reader = new Readability(dom.window.document);
  const article = reader.parse();

  if (!article?.textContent) {
    return null;
  }

  const normalizedContent = normalizeArticleText(article.textContent);

  if (normalizedContent.length < MIN_CONTENT_LENGTH) {
    return null;
  }

  const normalizedExcerpt = article.excerpt
    ? normalizeArticleText(article.excerpt)
    : createExcerpt(normalizedContent);

  return {
    title: article.title?.trim() || "タイトル不明",
    content: normalizedContent,
    excerpt: normalizedExcerpt,
    contentLength: normalizedContent.length,
  };
}
