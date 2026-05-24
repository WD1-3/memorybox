import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MemoryBox",
  description: "A personal memory space with an AI curator and a daily review ritual.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full font-sans text-[var(--ink)]">{children}</body>
    </html>
  );
}
