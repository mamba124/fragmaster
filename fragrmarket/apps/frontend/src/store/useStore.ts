import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, Listing } from "@/types";

type Language = "ru" | "ro";

interface LangState {
  lang: Language;
  setLang: (lang: Language) => void;
  toggle: () => void;
}

export const useLangStore = create<LangState>()(
  persist(
    (set) => ({
      lang: "ru",
      setLang: (lang) => set({ lang }),
      toggle: () => set((s) => ({ lang: s.lang === "ru" ? "ro" : "ru" })),
    }),
    { name: "lang-store" }
  )
);

interface AuthState {
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    { name: "auth-store" }
  )
);

interface FiltersState {
  type: string;
  brand: string;
  concentration: string;
  minPrice: string;
  maxPrice: string;
  minVolume: string;
  maxVolume: string;
  minTotalVolume: string;
  maxTotalVolume: string;
  minFillPct: string;
  maxFillPct: string;
  sellerUsername: string;
  hasBox: boolean;
  hasReceipt: boolean;
  year: string;
  sort: string;
  setFilter: <K extends keyof Omit<FiltersState, "setFilter" | "reset">>(key: K, value: FiltersState[K]) => void;
  reset: () => void;
}

const defaultFilters = {
  type: "",
  brand: "",
  concentration: "",
  minPrice: "",
  maxPrice: "",
  minVolume: "",
  maxVolume: "",
  minTotalVolume: "",
  maxTotalVolume: "",
  minFillPct: "",
  maxFillPct: "",
  sellerUsername: "",
  hasBox: false,
  hasReceipt: false,
  year: "",
  sort: "",
};

export const useFiltersStore = create<FiltersState>()((set) => ({
  ...defaultFilters,
  setFilter: (key, value) => set({ [key]: value }),
  reset: () => set(defaultFilters),
}));

interface CartState {
  items: Listing[];
  addItem: (item: Listing) => void;
  removeItem: (id: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  addItem: (item) => set((s) => ({ items: s.items.find((i) => i.id === item.id) ? s.items : [...s.items, item] })),
  removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
  clear: () => set({ items: [] }),
}));

interface FavoritesState {
  ids: Set<string>;
  hydrated: boolean;
  setIds: (ids: string[]) => void;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()((set, get) => ({
  ids: new Set<string>(),
  hydrated: false,
  setIds: (ids) => set({ ids: new Set(ids), hydrated: true }),
  add: (id) => set((s) => { const next = new Set(s.ids); next.add(id); return { ids: next }; }),
  remove: (id) => set((s) => { const next = new Set(s.ids); next.delete(id); return { ids: next }; }),
  clear: () => set({ ids: new Set(), hydrated: false }),
  has: (id) => get().ids.has(id),
}));
