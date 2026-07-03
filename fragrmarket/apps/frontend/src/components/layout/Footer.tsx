"use client";
import Link from "next/link";
import { useT } from "@/lib/i18n";

export function Footer() {
  const t = useT();
  return (
    <footer className="border-t border-gray-200 bg-gray-50 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-lg font-bold text-brand-600">Osmotekamd</span>
            <p className="text-sm text-gray-500 mt-1">{t("brandTagline")}</p>
          </div>
          <nav className="flex gap-6 text-sm text-gray-500">
            <Link href="/catalog" className="hover:text-brand-600">{t("footerCatalog")}</Link>
            <Link href="/listings/new" className="hover:text-brand-600">{t("footerSell")}</Link>
            <Link href="/recommend" className="hover:text-brand-600">{t("footerAi")}</Link>
          </nav>
          <p className="text-xs text-gray-400">© {new Date().getFullYear()} Osmotekamd</p>
        </div>
      </div>
    </footer>
  );
}
