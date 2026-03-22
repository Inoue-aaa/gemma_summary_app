export type ApiErrorCode =
  | "INVALID_URL"
  | "FETCH_FAILED"
  | "EXTRACTION_FAILED"
  | "OLLAMA_REQUEST_FAILED"
  | "OLLAMA_RESPONSE_INVALID"
  | "INTERNAL_ERROR";

export type ApiError = {
  code: ApiErrorCode;
  message: string;
};

export type ArticleExtractionResult = {
  title: string;
  content: string;
  excerpt: string;
  contentLength: number;
};

export type SummaryResult = {
  summary: string;
  keyPoints: [string, string, string];
};

export type SummarizeSuccessData = {
  title: string;
  url: string;
  excerpt: string;
  contentLength: number;
  summary: string;
  keyPoints: [string, string, string];
};

export type SummarizeSuccessResponse = {
  ok: true;
  data: SummarizeSuccessData;
};

export type SummarizeErrorResponse = {
  ok: false;
  error: ApiError;
};

export type SummarizeResponse = SummarizeSuccessResponse | SummarizeErrorResponse;
