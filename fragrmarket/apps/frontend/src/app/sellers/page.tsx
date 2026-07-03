"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usersApi } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { Spinner } from "@/components/ui/Spinner";
import type { TopSeller } from "@/types";

export default function SellersPage() {
  const t = useT();
  const [sellers, setSellers] = useState<TopSeller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi.topSellers(20).then(({ data }) => setSellers(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("sellersTitle")}</h1>
        <p className="text-sm text-gray-500 mt-1">{t("sellersSub")}</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : sellers.length === 0 ? (
        <p className="text-center text-gray-500 py-12">{t("homeNoTopSellers")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sellers.map((s) => (
            <Link
              key={s.id}
              href={`/users/${s.id}`}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-brand-400 hover:shadow-sm transition"
            >
              <div className="h-14 w-14 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xl font-bold shrink-0">
                {(s.profile?.displayName || s.username).charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold text-gray-900 truncate">{s.profile?.displayName || s.username}</p>
                  {s.profile?.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                </div>
                <p className="text-xs text-gray-500">@{s.username}</p>
                <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                  <span className="text-yellow-400">★</span>
                  <span className="font-medium">{s.profile?.rating.toFixed(1)}</span>
                  <span className="text-gray-400">({s.profile?.ratingCount})</span>
                  <span className="text-gray-400 mx-1">·</span>
                  <span className="text-xs text-gray-500">{s._count.listings} {t("sellerActiveListings")}</span>
                </div>
                {s.profile?.city && <p className="text-xs text-gray-400 mt-0.5">📍 {s.profile.city}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
