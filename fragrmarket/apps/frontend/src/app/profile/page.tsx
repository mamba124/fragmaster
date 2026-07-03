"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/useStore";
import { useT, useLang, formatPrice, formatDate } from "@/lib/i18n";
import { listingsApi, transactionsApi } from "@/lib/api";
import { ListingCard } from "@/components/listings/ListingCard";
import { Badge, useListingStatusBadge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import type { Listing, Transaction } from "@/types";

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const lang = useLang();
  const statusBadge = useListingStatusBadge();
  const [listings, setListings] = useState<Listing[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tab, setTab] = useState<"listings" | "transactions">("listings");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    Promise.all([
      listingsApi.byUser(user.id).then(({ data }) => setListings(data)),
      transactionsApi.list().then(({ data }) => setTransactions(data)),
    ]).finally(() => setLoading(false));
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 flex items-start gap-4">
        <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-2xl font-bold shrink-0">
          {(user.displayName || user.username).charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900">{user.displayName || user.username}</h1>
          <p className="text-sm text-gray-500">@{user.username}</p>
          {user.rating !== undefined && (
            <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
              <span className="text-yellow-400">★</span>
              <span>{user.rating.toFixed(1)} ({user.ratingCount} {t("listingReviews")})</span>
            </div>
          )}
        </div>
        <Link href="/listings/new" className="shrink-0">
          <button className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50">{t("profileNewListing")}</button>
        </Link>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {([["listings", t("profileMyListings")], ["transactions", t("profileMyTransactions")]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key as "listings" | "transactions")} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === key ? "border-brand-600 text-brand-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : tab === "listings" ? (
        listings.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p className="mb-3">{t("profileNoListings")}</p>
            <Link href="/listings/new" className="text-brand-600 hover:underline text-sm">{t("profileCreateFirst")}</Link>
          </div>
        )
      ) : (
        transactions.length > 0 ? (
          <div className="space-y-3">
            {transactions.map((tx) => {
              const statusInfo = statusBadge(tx.status);
              const isBuyer = tx.buyer.id === user.id;
              return (
                <Link key={tx.id} href={`/transactions/${tx.id}`} className="flex items-center gap-4 rounded-xl border border-gray-200 p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{tx.listing.fragrance.brand} — {tx.listing.fragrance.name}</p>
                    <p className="text-sm text-gray-500">{isBuyer ? `${t("profileSeller")}: ${tx.seller.profile?.displayName || tx.seller.username}` : `${t("profileBuyer")}: ${tx.buyer.profile?.displayName || tx.buyer.username}`}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(tx.createdAt, lang)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900">{formatPrice(tx.amount)}</p>
                    <Badge variant={statusInfo.variant} className="mt-1">{statusInfo.label}</Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">{t("profileNoTransactions")}</div>
        )
      )}
    </div>
  );
}
