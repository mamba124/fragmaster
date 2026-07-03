"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fragrancesApi } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { Spinner } from "@/components/ui/Spinner";
import type { Fragrance } from "@/types";

export default function BrandsPage() {
  const t = useT();
  const [items, setItems] = useState<Fragrance[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fragrancesApi.list({ limit: 200 }).then(({ data }) => setItems(data.items)).finally(() => setLoading(false));
  }, []);

  // Group by brand, count fragrances
  const brands = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of items) map.set(f.brand, (map.get(f.brand) || 0) + 1);
    const arr = Array.from(map.entries()).map(([brand, count]) => ({ brand, count }));
    arr.sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
    if (!search) return arr;
    return arr.filter((b) => b.brand.toLowerCase().includes(search.toLowerCase()));
  }, [items, search]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("brandsTitle")}</h1>
        <p className="text-sm text-gray-500 mt-1">{t("brandsSub")}</p>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t("filterBrandPlaceholder")}
        className="mb-6 w-full sm:w-80 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
      />

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : brands.length === 0 ? (
        <p className="text-center text-gray-500 py-12">{t("catalogEmpty")}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((b) => (
            <Link
              key={b.brand}
              href={`/catalog?brand=${encodeURIComponent(b.brand)}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-4 hover:border-brand-400 hover:shadow-sm transition"
            >
              <span className="font-semibold text-gray-900 truncate">{b.brand}</span>
              <span className="text-xs text-gray-500 shrink-0">{b.count}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
