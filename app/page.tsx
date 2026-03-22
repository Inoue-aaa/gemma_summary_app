"use client";

import { FormEvent, useState } from "react";
import type { SummarizeResponse, SummarizeSuccessData } from "@/lib/types";

const INITIAL_URL = "https://example.com/article";

export default function HomePage() {
  const [url, setUrl] = useState(INITIAL_URL);
  const [isLoading, setIsLoading] = useState(false);
  const [statusText, setStatusText] = useState("URLを入力して要約を実行できます。");
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState<SummarizeSuccessData | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setResult(null);
    setStatusText("記事URLを受け取り、サーバー側でHTMLを取得しています...");

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const data = (await response.json()) as SummarizeResponse;

      if (!data.ok) {
        setStatusText("処理が完了しませんでした。");
        setErrorMessage(data.error.message);
        return;
      }

      setResult(data.data);
      setStatusText("HTML取得、本文抽出、要約生成が完了しました。");
    } catch {
      setStatusText("通信に失敗しました。");
      setErrorMessage("API の呼び出しに失敗しました。Next.js サーバーが動いているか確認してください。");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="hero">
        <h1>記事URL要約アプリ</h1>
        <p>
          URL先の HTML を取得し、Readability で本文を抽出してから、
          ローカルの Ollama 上で動く <code>gemma3:12b</code> に要約させる学習用ミニアプリです。
        </p>
      </section>

      <section className="card stack">
        <form className="form-row" onSubmit={handleSubmit}>
          <label className="label" htmlFor="article-url">
            記事URL
          </label>
          <input
            id="article-url"
            className="input"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com/article"
            disabled={isLoading}
          />
          <button className="button" type="submit" disabled={isLoading}>
            {isLoading ? "要約中..." : "要約を実行"}
          </button>
        </form>

        <p className="hint">
          対象は一般的な記事ページです。JavaScript 依存の強いページやログイン必須ページでは失敗することがあります。
        </p>

        <div className="status">{statusText}</div>

        {errorMessage ? <div className="error">{errorMessage}</div> : null}
      </section>

      {result ? (
        <div className="stack" style={{ marginTop: 24 }}>
          <section className="card">
            <h2 className="section-title">抽出結果</h2>
            <dl className="meta-list">
              <div className="meta-item">
                <dt>記事タイトル</dt>
                <dd>{result.title}</dd>
              </div>
              <div className="meta-item">
                <dt>抽出文字数</dt>
                <dd>{result.contentLength.toLocaleString()} 文字</dd>
              </div>
              <div className="meta-item">
                <dt>対象URL</dt>
                <dd>
                  <a href={result.url} target="_blank" rel="noreferrer">
                    リンクを開く
                  </a>
                </dd>
              </div>
            </dl>

            <h3 className="section-title" style={{ marginTop: 20 }}>
              本文プレビュー
            </h3>
            <p className="preview">{result.excerpt}</p>
          </section>

          <section className="card">
            <h2 className="section-title">要約結果</h2>
            <p className="summary">{result.summary}</p>

            <h3 className="section-title" style={{ marginTop: 20 }}>
              重要ポイント3点
            </h3>
            <ol className="point-list">
              {result.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ol>
          </section>
        </div>
      ) : null}
    </main>
  );
}
