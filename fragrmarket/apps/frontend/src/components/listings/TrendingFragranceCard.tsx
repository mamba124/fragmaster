"use client";
import Link from "next/link";
import { useT, useLang, pluralizeOffers } from "@/lib/i18n";
import { Badge } from "@/components/ui/Badge";
import type { TrendingFragrance } from "@/types";

interface Props {
  fragrance: TrendingFragrance;
}

export function TrendingFragranceCard({ fragrance }: Props) {
  const t = useT();
  const lang = useLang();
  const count = fragrance._count.listings;

  return (
    <Link
      href={`/fragrances/${fragrance.id}`}
      className="group flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 hover:border-brand-400 hover:shadow-sm transition"
    >
      <div className="h-14 w-14 shrink-0 rounded-lg bg-gradient-to-br from-brand-100 to-orange-100 flex items-center justify-center text-brand-700 font-bold text-lg">
        {fragrance.brand.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 truncate">{fragrance.brand}</p>
        <p className="font-semibold text-gray-900 truncate group-hover:text-brand-600">{fragrance.name}</p>
        <div className="flex items-center gap-2 mt-1">
          {fragrance.concentration && <Badge variant="brand" className="!text-[10px] !px-1.5">{fragrance.concentration}</Badge>}
          <span className="text-xs text-gray-500">
            {count} {pluralizeOffers(count, lang)}
          </span>
        </div>
      </div>
      <span className="text-brand-500 text-xl group-hover:translate-x-0.5 transition-transform shrink-0">›</span>
    </Link>
  );
}
