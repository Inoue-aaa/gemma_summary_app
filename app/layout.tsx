import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "記事URL要約アプリ",
  description: "URLから本文を抽出し、Ollama の gemma3:12b で要約するローカル専用アプリです。",
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
