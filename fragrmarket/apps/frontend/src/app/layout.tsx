import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { FavoritesHydrator } from "@/components/providers/FavoritesHydrator";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "Osmotekamd — Маркетплейс ароматов", template: "%s | Osmotekamd" },
  description: "Покупайте и продавайте оригинальные ароматы — флаконы, сплиты и декан­ты от проверенных продавцов.",
  keywords: ["парфюм", "аромат", "духи", "маркетплейс", "декант", "сплит", "распив"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={inter.variable}>
      <body className="flex min-h-screen flex-col">
        <QueryProvider>
          <FavoritesHydrator />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
