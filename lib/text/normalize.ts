const MAX_CONTENT_LENGTH = 8000;
const PREVIEW_LENGTH = 420;

export function normalizeArticleText(rawText: string): string {
  const normalizedLineBreaks = rawText.replace(/\r\n?/g, "\n");
  const collapsedSpaces = normalizedLineBreaks.replace(/[^\S\n]+/g, " ");
  const collapsedParagraphs = collapsedSpaces.replace(/\n{3,}/g, "\n\n");

  return collapsedParagraphs.trim();
}

export function limitArticleText(text: string, maxLength = MAX_CONTENT_LENGTH): string {
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trim()}…`;
}

export function createExcerpt(text: string, maxLength = PREVIEW_LENGTH): string {
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trim()}…`;
}

export const textLimits = {
  maxContentLength: MAX_CONTENT_LENGTH,
  previewLength: PREVIEW_LENGTH,
};
