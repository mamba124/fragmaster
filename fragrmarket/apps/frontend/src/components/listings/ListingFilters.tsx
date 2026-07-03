"use client";
import { useFiltersStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";

export type CategoryKey = "splits" | "bottles" | "decants" | "sluda" | "all";

interface Props {
  category?: CategoryKey;
}

const CONCENTRATIONS = [
  { value: "", labelKey: "filterAny" as const },
  { value: "PARFUM", label: "Parfum" },
  { value: "EDP", label: "EDP" },
  { value: "EDT", label: "EDT" },
  { value: "EDC", label: "EDC" },
];

// Which filters are visible per category
const VIS: Record<CategoryKey, { totalVolume: boolean; remainingVolume: boolean; fillPct: boolean; price: boolean; brand: boolean; seller: boolean; concentration: boolean; year: boolean; hasBox: boolean; hasReceipt: boolean }> = {
  splits:  { totalVolume: true,  remainingVolume: false, fillPct: true,  price: true, brand: true, seller: true, concentration: true,  year: true,  hasBox: false, hasReceipt: false },
  bottles: { totalVolume: true,  remainingVolume: false, fillPct: true,  price: true, brand: true, seller: true, concentration: true,  year: true,  hasBox: true,  hasReceipt: true  },
  decants: { totalVolume: false, remainingVolume: true,  fillPct: false, price: true, brand: true, seller: true, concentration: true,  year: false, hasBox: false, hasReceipt: false },
  sluda:   { totalVolume: false, remainingVolume: true,  fillPct: false, price: true, brand: true, seller: true, concentration: false, year: false, hasBox: false, hasReceipt: false },
  all:     { totalVolume: true,  remainingVolume: true,  fillPct: true,  price: true, brand: true, seller: true, concentration: true,  year: true,  hasBox: true,  hasReceipt: true  },
};

export function ListingFilters({ category = "all" }: Props) {
  const filters = useFiltersStore();
  const t = useT();
  const v = VIS[category];

  const SORTS = [
    { value: "", label: t("filterNewest") },
    { value: "price_asc", label: t("filterPriceAsc") },
    { value: "price_desc", label: t("filterPriceDesc") },
  ];

  return (
    <aside className="space-y-5">
      {v.price && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterPrice")}</h3>
          <div className="flex gap-2">
            <input type="number" placeholder={t("filterFrom")} value={filters.minPrice} onChange={(e) => filters.setFilter("minPrice", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
            <input type="number" placeholder={t("filterTo")} value={filters.maxPrice} onChange={(e) => filters.setFilter("maxPrice", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
          </div>
        </div>
      )}

      {v.brand && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterBrand")}</h3>
          <input
            type="text"
            placeholder={t("filterBrandPlaceholder")}
            value={filters.brand}
            onChange={(e) => filters.setFilter("brand", e.target.value)}
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
      )}

      {v.seller && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterSeller")}</h3>
          <input
            type="text"
            placeholder={t("filterSellerPlaceholder")}
            value={filters.sellerUsername}
            onChange={(e) => filters.setFilter("sellerUsername", e.target.value)}
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
      )}

      {v.totalVolume && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterTotalVolume")}</h3>
          <div className="flex gap-2">
            <input type="number" placeholder={t("filterMin")} value={filters.minTotalVolume} onChange={(e) => filters.setFilter("minTotalVolume", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
            <input type="number" placeholder={t("filterMax")} value={filters.maxTotalVolume} onChange={(e) => filters.setFilter("maxTotalVolume", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
          </div>
        </div>
      )}

      {v.remainingVolume && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{category === "decants" ? t("filterDecantVolume") : t("filterVolume")}</h3>
          <div className="flex gap-2">
            <input type="number" placeholder={t("filterMin")} value={filters.minVolume} onChange={(e) => filters.setFilter("minVolume", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
            <input type="number" placeholder={t("filterMax")} value={filters.maxVolume} onChange={(e) => filters.setFilter("maxVolume", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
          </div>
        </div>
      )}

      {v.fillPct && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterFillPct")}</h3>
          <div className="flex gap-2">
            <input type="number" min={0} max={100} placeholder="0" value={filters.minFillPct} onChange={(e) => filters.setFilter("minFillPct", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
            <input type="number" min={0} max={100} placeholder="100" value={filters.maxFillPct} onChange={(e) => filters.setFilter("maxFillPct", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm" />
          </div>
        </div>
      )}

      {v.concentration && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterConcentration")}</h3>
          <div className="space-y-1.5">
            {CONCENTRATIONS.map((c) => (
              <label key={c.value} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="concentration" value={c.value} checked={filters.concentration === c.value} onChange={() => filters.setFilter("concentration", c.value)} className="accent-brand-600" />
                <span className="text-sm text-gray-700">{c.labelKey ? t(c.labelKey) : c.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {v.year && (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterYear")}</h3>
          <input
            type="number"
            placeholder="2010"
            min={1900}
            max={2030}
            value={filters.year}
            onChange={(e) => filters.setFilter("year", e.target.value)}
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-2">{t("filterSort")}</h3>
        <select value={filters.sort} onChange={(e) => filters.setFilter("sort", e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm">
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {v.hasBox && (
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={filters.hasBox} onChange={(e) => filters.setFilter("hasBox", e.target.checked)} className="accent-brand-600 h-4 w-4" />
          <span className="text-sm text-gray-700">{t("filterHasBox")}</span>
        </label>
      )}

      {v.hasReceipt && (
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={filters.hasReceipt} onChange={(e) => filters.setFilter("hasReceipt", e.target.checked)} className="accent-brand-600 h-4 w-4" />
          <span className="text-sm text-gray-700">{t("filterWithReceipt")}</span>
        </label>
      )}

      <Button variant="outline" size="sm" className="w-full" onClick={filters.reset}>{t("filterReset")}</Button>
    </aside>
  );
}
