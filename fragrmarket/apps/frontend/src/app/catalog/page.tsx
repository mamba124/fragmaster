"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { listingsApi, searchApi } from "@/lib/api";
import { useFiltersStore } from "@/store/useStore";
import { useT, useLang } from "@/lib/i18n";
import { ListingGrid } from "@/components/listings/ListingGrid";
import { ListingFilters, type CategoryKey } from "@/components/listings/ListingFilters";
import type { Listing } from "@/types";

function pluralizeRu(n: number) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "объявление";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "объявления";
  return "объявлений";
}

function pluralizeRo(n: number) {
  if (n === 1) return "anunț";
  if (n === 0 || (n % 100 >= 1 && n % 100 <= 19)) return "anunțuri";
  return "de anunțuri";
}

// Map URL category param to listing type filter
const CATEGORY_MAP: Record<string, { type: string; key: CategoryKey; titleKey: "catSplitsTitle" | "catBottlesTitle" | "catDecantsTitle" | "catSludaTitle"; subKey: "catSplitsSub" | "catBottlesSub" | "catDecantsSub" | "catSludaSub" }> = {
  splits:  { type: "SPLIT",            key: "splits",  titleKey: "catSplitsTitle",  subKey: "catSplitsSub" },
  bottles: { type: "BOTTLE_REMAINDER", key: "bottles", titleKey: "catBottlesTitle", subKey: "catBottlesSub" },
  decants: { type: "DECANT",           key: "decants", titleKey: "catDecantsTitle", subKey: "catDecantsSub" },
  sluda:   { type: "",                 key: "sluda",   titleKey: "catSludaTitle",   subKey: "catSludaSub" },
};

export default function CatalogPage() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category") || "";
  const typeParam = searchParams.get("type") || "";

  const filters = useFiltersStore();
  const t = useT();
  const lang = useLang();

  const category = useMemo<{ cfg: typeof CATEGORY_MAP[string] | null; key: CategoryKey }>(() => {
    if (CATEGORY_MAP[categoryParam]) return { cfg: CATEGORY_MAP[categoryParam], key: CATEGORY_MAP[categoryParam].key };
    // Try to map URL ?type=… into a category as well
    const entry = Object.values(CATEGORY_MAP).find((c) => c.type === typeParam);
    if (entry) return { cfg: entry, key: entry.key };
    return { cfg: null, key: "all" };
  }, [categoryParam, typeParam]);

  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setPage(1); }, [
    q, categoryParam, typeParam,
    filters.type, filters.brand, filters.concentration, filters.minPrice, filters.maxPrice,
    filters.minVolume, filters.maxVolume, filters.minTotalVolume, filters.maxTotalVolume,
    filters.minFillPct, filters.maxFillPct, filters.sellerUsername, filters.hasBox, filters.hasReceipt,
    filters.year, filters.sort,
  ]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const params: Record<string, string | number> = { page, limit: 20 };

        // Category drives type filter when present
        if (category.cfg?.type) params.type = category.cfg.type;
        else if (filters.type) params.type = filters.type;

        if (filters.brand) params.brand = filters.brand;
        if (filters.concentration) params.concentration = filters.concentration;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;
        if (filters.minVolume) params.minVolume = filters.minVolume;
        if (filters.maxVolume) params.maxVolume = filters.maxVolume;
        if (filters.minTotalVolume) params.minTotalVolume = filters.minTotalVolume;
        if (filters.maxTotalVolume) params.maxTotalVolume = filters.maxTotalVolume;
        if (filters.minFillPct) params.minFillPct = filters.minFillPct;
        if (filters.maxFillPct) params.maxFillPct = filters.maxFillPct;
        if (filters.sellerUsername) params.sellerUsername = filters.sellerUsername;
        if (filters.hasBox) params.hasBox = "true";
        if (filters.hasReceipt) params.hasReceipt = "true";
        if (filters.year) params.year = filters.year;
        if (filters.sort) params.sort = filters.sort;

        if (q) {
          const { data } = await searchApi.search(q, params);
          setListings(data.listings.items);
          setTotal(data.listings.total);
          setPages(data.listings.pages);
        } else {
          const { data } = await listingsApi.list(params);
          setListings(data.items);
          setTotal(data.total);
          setPages(data.pages);
        }
      } catch {
        setListings([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [q, page, category, filters.type, filters.brand, filters.concentration, filters.minPrice, filters.maxPrice, filters.minVolume, filters.maxVolume, filters.minTotalVolume, filters.maxTotalVolume, filters.minFillPct, filters.maxFillPct, filters.sellerUsername, filters.hasBox, filters.hasReceipt, filters.year, filters.sort]);

  const plural = lang === "ro" ? pluralizeRo(total) : pluralizeRu(total);

  const title = q ? `${t("catalogResults")} «${q}»` : category.cfg ? t(category.cfg.titleKey) : t("catalog");
  const subtitle = !q && category.cfg ? t(category.cfg.subKey) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
          {!loading && <p className="text-sm text-gray-500 mt-1">{total} {plural}</p>}
        </div>
      </div>

      <div className="flex gap-8">
        <div className="hidden lg:block w-60 shrink-0">
          <ListingFilters category={category.key} />
        </div>

        <div className="flex-1 min-w-0">
          <ListingGrid listings={listings} loading={loading} emptyMessage={q ? `${t("catalogEmptyWithQuery")} «${q}»` : t("catalogEmpty")} />

          {pages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50">{t("catalogPrev")}</button>
              <span className="px-3 py-1.5 text-sm text-gray-600">{t("catalogPage")} {page} {t("catalogOf")} {pages}</span>
              <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="px-3 py-1.5 rounded border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50">{t("catalogNext")}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
