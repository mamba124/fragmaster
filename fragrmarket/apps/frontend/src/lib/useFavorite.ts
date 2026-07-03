"use client";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { favoritesApi } from "@/lib/api";
import { useAuthStore, useFavoritesStore } from "@/store/useStore";

/** Hydrate favorite IDs once after login. Safe to call from many places. */
export function useFavoritesHydration() {
  const user = useAuthStore((s) => s.user);
  const { hydrated, setIds, clear } = useFavoritesStore();

  useEffect(() => {
    if (!user) {
      clear();
      return;
    }
    if (hydrated) return;
    favoritesApi.ids().then(({ data }) => setIds(data)).catch(() => {});
  }, [user, hydrated, setIds, clear]);
}

/** Toggle a single listing's favorite state with optimistic UI. */
export function useFavorite(listingId: string) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isFavorite = useFavoritesStore((s) => s.ids.has(listingId));
  const add = useFavoritesStore((s) => s.add);
  const remove = useFavoritesStore((s) => s.remove);

  const toggle = useCallback(async () => {
    if (!user) { router.push("/login"); return; }
    if (isFavorite) {
      remove(listingId);
      try { await favoritesApi.remove(listingId); } catch { add(listingId); }
    } else {
      add(listingId);
      try { await favoritesApi.add(listingId); } catch { remove(listingId); }
    }
  }, [user, isFavorite, listingId, add, remove, router]);

  return { isFavorite, toggle, canFavorite: !!user };
}
