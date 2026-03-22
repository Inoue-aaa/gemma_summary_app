import type { SummaryResult } from "@/lib/types";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "gemma3:12b";

type OllamaGenerateResponse = {
  response?: string;
};

export class OllamaRequestError extends Error {}
export class OllamaResponseError extends Error {}

function buildPrompt(articleText: string): string {
  return [
    "あなたは記事要約アシスタントです。",
    "次の記事本文だけを根拠に、日本語で簡潔に要約してください。",
    "本文に書かれていない推測や補足は入れないでください。",
    "出力形式は必ず次の JSON にしてください。",
    '{"summary":"短い要約","keyPoints":["重要ポイント1","重要ポイント2","重要ポイント3"]}',
    "keyPoints は必ず3件にしてください。",
    "",
    "記事本文:",
    articleText,
  ].join("\n");
}

function parseSummaryResponse(rawResponse: string): SummaryResult {
  try {
    const parsed = JSON.parse(rawResponse) as Partial<SummaryResult>;

    if (
      typeof parsed.summary !== "string" ||
      !Array.isArray(parsed.keyPoints) ||
      parsed.keyPoints.length !== 3 ||
      parsed.keyPoints.some((point) => typeof point !== "string")
    ) {
      throw new Error("invalid shape");
    }

    return {
      summary: parsed.summary.trim(),
      keyPoints: [
        parsed.keyPoints[0].trim(),
        parsed.keyPoints[1].trim(),
        parsed.keyPoints[2].trim(),
      ],
    };
  } catch {
    throw new OllamaResponseError("Ollama の応答を解釈できませんでした。");
  }
}

export async function summarizeWithOllama(articleText: string): Promise<SummaryResult> {
  let response: Response;

  try {
    response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: buildPrompt(articleText),
        stream: false,
        format: "json",
      }),
    });
  } catch {
    throw new OllamaRequestError("Ollama への接続に失敗しました。");
  }

  if (!response.ok) {
    throw new OllamaRequestError("Ollama への要約リクエストに失敗しました。");
  }

  const data = (await response.json()) as OllamaGenerateResponse;

  if (typeof data.response !== "string" || data.response.trim() === "") {
    throw new OllamaResponseError("Ollama から有効な応答が返りませんでした。");
  }

  return parseSummaryResponse(data.response);
}
