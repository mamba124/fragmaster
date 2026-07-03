"use client";
import Link from "next/link";
import Image from "next/image";
import type { Listing } from "@/types";
import { Badge, useListingTypeBadge } from "@/components/ui/Badge";
import { formatPrice, formatPricePerMl, useT } from "@/lib/i18n";
import { FavoriteButton } from "./FavoriteButton";

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const photo = listing.photos[0];
  const typeBadge = useListingTypeBadge();
  const typeInfo = typeBadge(listing.type);
  const t = useT();
  const volumePct = Math.round((listing.volumeRemainingMl / listing.volumeTotalMl) * 100);
  const perMl = formatPricePerMl(listing.price, listing.volumeRemainingMl);

  return (
    <Link href={`/listings/${listing.id}`} className="group block rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative aspect-square bg-gray-100">
        {photo ? (
          <Image src={photo.url} alt={`${listing.fragrance.brand} ${listing.fragrance.name}`} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 768px) 50vw, 25vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300">
            <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
        )}
        <div className="absolute top-2 left-2">
          <Badge variant={typeInfo.variant}>{typeInfo.label}</Badge>
        </div>
        <div className="absolute top-2 right-2">
          <FavoriteButton listingId={listing.id} variant="overlay" className="h-8 w-8 shadow-sm" />
        </div>
      </div>

      <div className="p-3">
        <p className="text-xs text-gray-500 truncate">{listing.fragrance.brand}</p>
        <h3 className="font-semibold text-gray-900 truncate mt-0.5">{listing.fragrance.name}</h3>
        {listing.fragrance.concentration && (
          <p className="text-xs text-gray-400 mt-0.5">{listing.fragrance.concentration}</p>
        )}

        <div className="mt-2 flex items-center gap-1.5">
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full" style={{ width: `${volumePct}%` }} />
          </div>
          <span className="text-xs text-gray-500 whitespace-nowrap">{listing.volumeRemainingMl}/{listing.volumeTotalMl} ml</span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="font-bold text-gray-900 leading-tight">{formatPrice(listing.price)}</p>
            {perMl && <p className="text-[11px] text-gray-500 leading-tight">{perMl} {t("listingPerMl")}</p>}
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500 shrink-0">
            <svg className="h-3 w-3 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            {(listing.seller.profile?.rating ?? 0).toFixed(1)}
          </div>
        </div>
      </div>
    </Link>
  );
}
