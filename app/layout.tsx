import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 입찰봇 캔두",
  description: "공고문 1건의 참가 가능 여부와 제출 서류, 마감일을 확인합니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
