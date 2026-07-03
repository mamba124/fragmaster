"use client";
import { useFavorite } from "@/lib/useFavorite";
import { useT } from "@/lib/i18n";

interface Props {
  listingId: string;
  variant?: "overlay" | "inline" | "button";
  className?: string;
}

export function FavoriteButton({ listingId, variant = "overlay", className = "" }: Props) {
  const { isFavorite, toggle, canFavorite } = useFavorite(listingId);
  const t = useT();

  const label = isFavorite ? t("favoritesRemove") : t("favoritesAdd");

  if (variant === "overlay") {
    return (
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(); }}
        aria-label={label}
        title={canFavorite ? label : t("favoritesLoginRequired")}
        className={`h-10 w-10 rounded-full backdrop-blur-sm flex items-center justify-center transition ${isFavorite ? "bg-red-500 text-white" : "bg-white/80 text-gray-600 hover:text-red-500"} ${className}`}
      >
        <svg className="h-5 w-5" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    );
  }

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(); }}
        aria-label={label}
        title={canFavorite ? label : t("favoritesLoginRequired")}
        className={`h-7 w-7 rounded-full flex items-center justify-center transition ${isFavorite ? "text-red-500" : "text-gray-300 hover:text-red-400"} ${className}`}
      >
        <svg className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    );
  }

  // "button" variant — full text button
  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${isFavorite ? "border-red-200 bg-red-50 text-red-700" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"} ${className}`}
    >
      <svg className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      {label}
    </button>
  );
}
