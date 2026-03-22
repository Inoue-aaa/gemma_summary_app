import { NextResponse } from "next/server";
import { extractArticleFromHtml } from "@/lib/extract/article";
import { summarizeWithOllama, OllamaRequestError, OllamaResponseError } from "@/lib/ollama/summarize";
import { createExcerpt, limitArticleText } from "@/lib/text/normalize";
import type { ApiError, SummarizeResponse } from "@/lib/types";

type SummarizeRequestBody = {
  url?: string;
};

function errorResponse(error: ApiError, status: number) {
  return NextResponse.json<SummarizeResponse>(
    {
      ok: false,
      error,
    },
    { status },
  );
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SummarizeRequestBody;
    const rawUrl = body.url?.trim() ?? "";

    if (!rawUrl || !isValidHttpUrl(rawUrl)) {
      return errorResponse(
        {
          code: "INVALID_URL",
          message: "URL の形式が正しくありません。http または https の記事URLを入力してください。",
        },
        400,
      );
    }

    let articleResponse: Response;

    try {
      articleResponse = await fetch(rawUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; LocalSummaryApp/1.0)",
        },
      });
    } catch {
      return errorResponse(
        {
          code: "FETCH_FAILED",
          message: "記事ページの取得に失敗しました。URLをご確認ください。",
        },
        502,
      );
    }

    if (!articleResponse.ok) {
      return errorResponse(
        {
          code: "FETCH_FAILED",
          message: "記事ページの取得に失敗しました。対象サイトが取得を許可していない可能性があります。",
        },
        502,
      );
    }

    const html = await articleResponse.text();
    const extractedArticle = extractArticleFromHtml(html, rawUrl);

    if (!extractedArticle) {
      return errorResponse(
        {
          code: "EXTRACTION_FAILED",
          message: "記事本文の抽出に失敗しました。",
        },
        422,
      );
    }

    const trimmedContent = limitArticleText(extractedArticle.content);
    const excerpt = createExcerpt(extractedArticle.content);

    const summaryResult = await summarizeWithOllama(trimmedContent);

    return NextResponse.json<SummarizeResponse>({
      ok: true,
      data: {
        title: extractedArticle.title,
        url: rawUrl,
        excerpt,
        contentLength: extractedArticle.contentLength,
        summary: summaryResult.summary,
        keyPoints: summaryResult.keyPoints,
      },
    });
  } catch (error) {
    if (error instanceof OllamaRequestError) {
      return errorResponse(
        {
          code: "OLLAMA_REQUEST_FAILED",
          message: error.message,
        },
        502,
      );
    }

    if (error instanceof OllamaResponseError) {
      return errorResponse(
        {
          code: "OLLAMA_RESPONSE_INVALID",
          message: error.message,
        },
        502,
      );
    }

    return errorResponse(
      {
        code: "INTERNAL_ERROR",
        message: "予期しないエラーが発生しました。",
      },
      500,
    );
  }
}
