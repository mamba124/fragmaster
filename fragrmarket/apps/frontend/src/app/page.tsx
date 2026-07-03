"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useT, useLang, pluralizeSellers, pluralizeDeals } from "@/lib/i18n";
import { listingsApi, fragrancesApi, usersApi } from "@/lib/api";
import { ListingCard } from "@/components/listings/ListingCard";
import { TrendingFragranceCard } from "@/components/listings/TrendingFragranceCard";
import { Spinner } from "@/components/ui/Spinner";
import type { Listing, TrendingFragrance, PlatformStats, TopSeller } from "@/types";

const BIG_CATEGORIES: { href: string; icon: string; labelKey: "heroCatSplits" | "heroCatBottles" | "heroCatDecants" | "heroCatSluda"; color: string }[] = [
  { href: "/catalog?category=splits",  icon: "🤝", labelKey: "heroCatSplits",  color: "from-blue-400 to-indigo-500" },
  { href: "/catalog?category=bottles", icon: "🍶", labelKey: "heroCatBottles", color: "from-brand-400 to-orange-500" },
  { href: "/catalog?category=decants", icon: "💧", labelKey: "heroCatDecants", color: "from-emerald-400 to-teal-500" },
  { href: "/catalog?category=sluda",   icon: "✨", labelKey: "heroCatSluda",   color: "from-amber-400 to-yellow-500" },
];

export default function HomePage() {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [trending, setTrending] = useState<TrendingFragrance[]>([]);
  const [recent, setRecent] = useState<Listing[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [topSellers, setTopSellers] = useState<TopSeller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fragrancesApi.trending(6).then(({ data }) => setTrending(data)),
      listingsApi.list({ limit: 8 }).then(({ data }) => setRecent(data.items)),
      fragrancesApi.stats().then(({ data }) => setStats(data)).catch(() => {}),
      usersApi.topSellers(4).then(({ data }) => setTopSellers(data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) router.push(`/catalog?q=${encodeURIComponent(search.trim())}`);
  }

  return (
    <>
      {/* HERO — compact: big centered search + AI plate + 4 big categories */}
      <section className="bg-gradient-to-b from-brand-50/60 via-orange-50/40 to-white border-b border-gray-100">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14 sm:px-6 lg:px-8">
          {/* Big search bar with embedded AI plate */}
          <form onSubmit={onSearch} className="max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-2 bg-white rounded-2xl shadow-lg border border-gray-200 p-2 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20 transition">
              <div className="flex-1 flex items-center gap-2 px-3 min-w-0">
                <svg className="h-5 w-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("bigSearchPlaceholder")}
                  className="flex-1 min-w-0 py-3 text-base bg-transparent focus:outline-none placeholder:text-gray-400"
                />
              </div>
              <div className="flex gap-2 shrink-0">
                <Link
                  href="/recommend"
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 px-4 py-3 text-sm font-medium text-white transition-colors whitespace-nowrap"
                >
                  <span>✨</span>
                  <span>{t("bigSearchAi")}</span>
                </Link>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 hover:bg-brand-700 px-5 py-3 text-sm font-medium text-white transition-colors"
                >
                  {t("bigSearchGo")}
                </button>
              </div>
            </div>
          </form>

          {/* 4 big category cards */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {BIG_CATEGORIES.map((cat) => (
              <Link
                key={cat.labelKey}
                href={cat.href}
                className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                <div className="relative">
                  <div className={`inline-flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.color} text-3xl sm:text-4xl shadow-sm`}>
                    {cat.icon}
                  </div>
                  <p className="mt-3 sm:mt-4 text-base sm:text-lg font-bold text-gray-900 tracking-wide">
                    {t(cat.labelKey)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{t("homeTrending")}</h2>
            <p className="text-sm text-gray-500 mt-1">{t("homeTrendingSub")}</p>
          </div>
        </div>
        {loading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : trending.length === 0 ? (
          <p className="text-gray-500 text-center py-8">{t("homeNoListings")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {trending.map((f) => <TrendingFragranceCard key={f.id} fragrance={f} />)}
          </div>
        )}
      </section>

      {/* RECENT LISTINGS */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">{t("homeRecent")}</h2>
          <Link href="/catalog" className="text-sm text-brand-600 hover:underline">{t("homeAll")}</Link>
        </div>
        {loading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : recent.length === 0 ? (
          <p className="text-gray-500 text-center py-8">{t("homeNoListings")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {recent.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}
      </section>

      {/* TOP SELLERS */}
      {topSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">{t("homeTopSellers")}</h2>
            <p className="text-sm text-gray-500 mt-1">{t("homeTopSellersSub")}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {topSellers.map((s) => (
              <Link
                key={s.id}
                href={`/users/${s.id}`}
                className="flex flex-col items-center rounded-xl border border-gray-200 bg-white p-4 hover:border-brand-400 hover:shadow-sm transition text-center"
              >
                <div className="h-14 w-14 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-lg font-bold">
                  {(s.profile?.displayName || s.username).charAt(0).toUpperCase()}
                </div>
                <p className="font-semibold text-gray-900 mt-2 text-sm truncate w-full">{s.profile?.displayName || s.username}</p>
                <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                  <span className="text-yellow-400">★</span>
                  <span className="font-medium">{s.profile?.rating.toFixed(1)}</span>
                  <span className="text-gray-400">({s.profile?.ratingCount})</span>
                </div>
                {s.profile?.city && <p className="text-[11px] text-gray-400 mt-0.5">📍 {s.profile.city}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* PLATFORM STATS */}
      {stats && (stats.sellers > 0 || stats.completedTx > 0) && (
        <section className="bg-gray-50 border-y border-gray-100">
          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
              <div>
                <p className="text-3xl font-bold text-brand-600">{stats.sellers.toLocaleString("ru-MD")}</p>
                <p className="text-sm text-gray-500 mt-1">{pluralizeSellers(stats.sellers, lang)}</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-brand-600">{stats.completedTx.toLocaleString("ru-MD")}</p>
                <p className="text-sm text-gray-500 mt-1">{pluralizeDeals(stats.completedTx, lang)}</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-brand-600">{stats.positivePct}%</p>
                <p className="text-sm text-gray-500 mt-1">{t("homeStatsPositive")}</p>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
