"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { favoritesApi } from "@/lib/api";
import { useAuthStore, useFavoritesStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { ListingCard } from "@/components/listings/ListingCard";
import { Spinner } from "@/components/ui/Spinner";
import type { Listing } from "@/types";

export default function FavoritesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const favoriteIds = useFavoritesStore((s) => s.ids);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    favoritesApi.list().then(({ data }) => setListings(data)).finally(() => setLoading(false));
  }, [user, router]);

  // When user unfavorites a listing, drop it from this page
  const visible = listings.filter((l) => favoriteIds.has(l.id));

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">❤ {t("favoritesTitle")}</h1>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : visible.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <div className="text-5xl mb-3">💔</div>
          <p>{t("favoritesEmpty")}</p>
          <p className="text-sm mt-1">{t("favoritesEmptyHint")}</p>
          <Link href="/catalog" className="inline-block mt-4 text-brand-600 hover:underline text-sm">{t("homeBrowse")} →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}
