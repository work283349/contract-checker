import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_TC } from "next/font/google";
import "./globals.css";
import SiteFooter from "./_components/SiteFooter";
import SiteHeader from "./_components/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 標題用的中文襯線字；Google 會依實際用到的字分片下載
const serifTC = Noto_Serif_TC({
  variable: "--font-serif-tc",
  weight: ["500", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "AI 合約審查器",
  description: "上傳合約，AI 在幾分鐘內標出風險條款、缺漏條款與修改建議。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} ${serifTC.variable} h-full antialiased`}
    >
      <body className="paper-grain flex min-h-full flex-col bg-paper text-ink">
        <SiteHeader />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
