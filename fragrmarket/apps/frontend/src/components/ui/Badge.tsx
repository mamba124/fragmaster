"use client";
import { clsx } from "clsx";
import { useT, type TKey } from "@/lib/i18n";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "brand";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  brand: "bg-brand-100 text-brand-700",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", variants[variant], className)}>
      {children}
    </span>
  );
}

const TYPE_MAP: Record<string, { key: TKey; variant: BadgeVariant }> = {
  BOTTLE_REMAINDER: { key: "typeBottle", variant: "brand" },
  SPLIT: { key: "typeSplit", variant: "info" },
  DECANT: { key: "typeDecant", variant: "success" },
};

const STATUS_MAP: Record<string, { key: TKey; variant: BadgeVariant }> = {
  ACTIVE: { key: "statusActive", variant: "success" },
  RESERVED: { key: "statusReserved", variant: "warning" },
  SOLD: { key: "statusSold", variant: "danger" },
  ARCHIVED: { key: "statusArchived", variant: "default" },
  PENDING: { key: "statusPending", variant: "warning" },
  COMPLETED: { key: "statusCompleted", variant: "success" },
  CANCELLED: { key: "statusCancelled", variant: "danger" },
  DISPUTED: { key: "statusDisputed", variant: "warning" },
};

const CATEGORY_MAP: Record<string, { key: TKey; variant: BadgeVariant; emoji: string }> = {
  SPLIT: { key: "catSplit", variant: "info", emoji: "🤝" },
  BOTTLE: { key: "catBottle", variant: "brand", emoji: "🍶" },
  NEW_MICA: { key: "catNewMica", variant: "success", emoji: "🆕" },
  DECANT: { key: "catDecant", variant: "success", emoji: "💧" },
  RARITY: { key: "catRarity", variant: "warning", emoji: "💎" },
  DISCONTINUED: { key: "catDiscontinued", variant: "danger", emoji: "🏺" },
};

export function useListingTypeBadge() {
  const t = useT();
  return (type: string): { label: string; variant: BadgeVariant } => {
    const m = TYPE_MAP[type];
    return m ? { label: t(m.key), variant: m.variant } : { label: type, variant: "default" };
  };
}

export function useListingStatusBadge() {
  const t = useT();
  return (status: string): { label: string; variant: BadgeVariant } => {
    const m = STATUS_MAP[status];
    return m ? { label: t(m.key), variant: m.variant } : { label: status, variant: "default" };
  };
}

export function useListingCategoryBadge() {
  const t = useT();
  return (category: string | null | undefined): { label: string; variant: BadgeVariant; emoji: string } | null => {
    if (!category) return null;
    const m = CATEGORY_MAP[category];
    return m ? { label: t(m.key), variant: m.variant, emoji: m.emoji } : null;
  };
}

export const CATEGORY_KEYS = Object.keys(CATEGORY_MAP) as Array<keyof typeof CATEGORY_MAP>;

// Kept for compatibility with non-hook callers (e.g. server components). Returns raw key, English label.
export function listingTypeBadge(type: string) {
  const m = TYPE_MAP[type];
  return m ? { label: m.key, variant: m.variant } : { label: type, variant: "default" as BadgeVariant };
}

export function listingStatusBadge(status: string) {
  const m = STATUS_MAP[status];
  return m ? { label: m.key, variant: m.variant } : { label: status, variant: "default" as BadgeVariant };
}
