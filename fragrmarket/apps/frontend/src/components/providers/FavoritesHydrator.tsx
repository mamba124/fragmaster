"use client";
import { useFavoritesHydration } from "@/lib/useFavorite";

export function FavoritesHydrator() {
  useFavoritesHydration();
  return null;
}
