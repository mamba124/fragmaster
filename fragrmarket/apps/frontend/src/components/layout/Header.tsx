"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore, useFavoritesStore } from "@/store/useStore";
import { logoutUser } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { LanguageToggle } from "./LanguageToggle";

const TOP_TABS: { href: string; key: "topBrands" | "topSellers" | "topCatalog" | "topForum" | "topFaq" | "topContacts" }[] = [
  { href: "/brands", key: "topBrands" },
  { href: "/sellers", key: "topSellers" },
  { href: "/catalog", key: "topCatalog" },
  { href: "/forum", key: "topForum" },
  { href: "/faq", key: "topFaq" },
  { href: "/contacts", key: "topContacts" },
];

const EVENT_KEYS = ["eventFair", "eventDiscount", "eventNew"] as const;

export function Header() {
  const { user } = useAuthStore();
  const favCount = useFavoritesStore((s) => s.ids.size);
  const router = useRouter();
  const t = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [eventIdx, setEventIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setEventIdx((i) => (i + 1) % EVENT_KEYS.length), 5000);
    return () => clearInterval(id);
  }, []);

  async function handleLogout() {
    await logoutUser();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
      {/* Top utility bar — slim */}
      <div className="bg-gray-900 text-gray-300 text-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-9 items-center justify-between gap-4">
            <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {TOP_TABS.map((tab, i) => (
                <span key={tab.href} className="flex items-center">
                  {i > 0 && <span className="text-gray-600 mx-1.5 select-none">·</span>}
                  <Link
                    href={tab.href}
                    className="px-1 py-0.5 whitespace-nowrap hover:text-white transition-colors"
                  >
                    {t(tab.key)}
                  </Link>
                </span>
              ))}
            </nav>
            <div className="hidden sm:flex items-center gap-2 min-w-0">
              <span className="text-gray-500 shrink-0">{t("eventsLabel")}:</span>
              <Link
                href="/forum"
                className="truncate text-brand-300 hover:text-white transition-colors"
                title={t(EVENT_KEYS[eventIdx])}
                key={eventIdx}
              >
                <span className="inline-block animate-fade-in">{t(EVENT_KEYS[eventIdx])}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main header — Logo, language, user actions */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="text-xl font-bold text-brand-600">Osmotekamd</span>
          </Link>

          <nav className="flex items-center gap-3">
            <LanguageToggle />
            {user ? (
              <>
                <Link href="/favorites" className="hidden sm:flex items-center gap-1 text-sm text-gray-600 hover:text-red-500 transition-colors" title={t("navFavorites")}>
                  <svg className="h-4 w-4" fill={favCount > 0 ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  {favCount > 0 && <span className="text-red-500 font-medium">{favCount}</span>}
                </Link>
                <Link href="/messages" className="hidden sm:block text-sm text-gray-600 hover:text-brand-600 transition-colors">{t("navMessages")}</Link>
                <Link href="/listings/new">
                  <Button size="sm">{t("navSell")}</Button>
                </Link>
                <div className="relative">
                  <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50">
                    <span className="hidden sm:block">{user.displayName || user.username}</span>
                    <div className="h-6 w-6 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold">
                      {(user.displayName || user.username).charAt(0).toUpperCase()}
                    </div>
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-lg border border-gray-200 bg-white shadow-lg py-1 z-50">
                      <Link href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setMenuOpen(false)}>{t("navProfile")}</Link>
                      <Link href="/profile/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setMenuOpen(false)}>{t("navSettings")}</Link>
                      <Link href="/favorites" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setMenuOpen(false)}>❤ {t("navFavorites")} {favCount > 0 && <span className="text-red-500 font-medium">({favCount})</span>}</Link>
                      <Link href="/messages" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 sm:hidden" onClick={() => setMenuOpen(false)}>{t("navMessages")}</Link>
                      <hr className="my-1 border-gray-100" />
                      <button onClick={handleLogout} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">{t("navLogout")}</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/login"><Button variant="outline" size="sm">{t("navLogin")}</Button></Link>
                <Link href="/register"><Button size="sm">{t("navRegister")}</Button></Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
