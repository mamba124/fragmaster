"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { listingsApi, transactionsApi, usersApi, aiApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT, useLang, formatPrice, formatPricePerMl, memberSince, pluralizeSales, pluralizePurchases, rating5to20 } from "@/lib/i18n";
import { Badge, useListingTypeBadge, useListingStatusBadge, useListingCategoryBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { ListingCard } from "@/components/listings/ListingCard";
import { SplitParticipationPanel } from "@/components/listings/SplitParticipationPanel";
import { FavoriteButton } from "@/components/listings/FavoriteButton";
import type { Listing, Fragrance } from "@/types";

interface SellerStats {
  salesCount?: number;
  purchasesCount?: number;
  createdAt?: string;
}

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const lang = useLang();
  const typeBadge = useListingTypeBadge();
  const statusBadge = useListingStatusBadge();
  const categoryBadge = useListingCategoryBadge();

  const [listing, setListing] = useState<Listing | null>(null);
  const [sellerStats, setSellerStats] = useState<SellerStats | null>(null);
  const [sameFragrance, setSameFragrance] = useState<Listing[]>([]);
  const [bySeller, setBySeller] = useState<Listing[]>([]);
  const [similar, setSimilar] = useState<Fragrance[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    listingsApi.get(id).then(async ({ data }) => {
      setListing(data);
      setLoading(false);

      // Parallel fetch of related sections
      const [sellerRes, sameFragRes, bySellerRes, similarRes] = await Promise.allSettled([
        usersApi.get(data.seller.id),
        listingsApi.list({ fragranceId: data.fragrance.id, limit: 8 }),
        listingsApi.byUser(data.seller.id, { status: "ACTIVE" }),
        aiApi.similar(data.fragrance.id),
      ]);

      if (sellerRes.status === "fulfilled") setSellerStats({ salesCount: sellerRes.value.data.salesCount, purchasesCount: sellerRes.value.data.purchasesCount, createdAt: sellerRes.value.data.createdAt });
      if (sameFragRes.status === "fulfilled") setSameFragrance(sameFragRes.value.data.items.filter((l: Listing) => l.id !== data.id).slice(0, 4));
      if (bySellerRes.status === "fulfilled") setBySeller(bySellerRes.value.data.filter((l: Listing) => l.id !== data.id).slice(0, 4));
      if (similarRes.status === "fulfilled") setSimilar(similarRes.value.data.similar || []);
    }).catch(() => setLoading(false));
  }, [id]);

  async function handleBuy() {
    if (!user) { router.push("/login"); return; }
    setBuying(true);
    setError("");
    try {
      const { data } = await transactionsApi.create(id);
      router.push(`/transactions/${data.id}`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(typeof msg === "string" ? msg : "—");
      setBuying(false);
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!listing) return <div className="text-center py-20 text-gray-500">{t("listingNotFound")}</div>;

  const typeInfo = typeBadge(listing.type);
  const statusInfo = statusBadge(listing.status);
  const categoryInfo = categoryBadge(listing.category);
  const volumePct = Math.round((listing.volumeRemainingMl / listing.volumeTotalMl) * 100);
  const perMl = formatPricePerMl(listing.price, listing.volumeRemainingMl);
  const isSeller = user?.id === listing.seller.id;
  const sellerCreated = sellerStats?.createdAt || listing.seller.createdAt;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* LEFT: Photos */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
            {listing.photos.length > 0 ? (
              <Image src={listing.photos[activePhoto]?.url} alt={`${listing.fragrance.brand} ${listing.fragrance.name}`} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-300">
                <svg className="h-20 w-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>
            )}
            <div className="absolute top-3 right-3">
              <FavoriteButton listingId={listing.id} variant="overlay" />
            </div>
          </div>
          {listing.photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {listing.photos.map((p, i) => (
                <button key={p.id} onClick={() => setActivePhoto(i)} className={`relative h-16 w-16 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${i === activePhoto ? "border-brand-500" : "border-transparent"}`}>
                  <Image src={p.url} alt="" fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Main info — the most prominent block */}
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge variant={typeInfo.variant}>{typeInfo.label}</Badge>
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              {categoryInfo && (
                <Badge variant={categoryInfo.variant}>{categoryInfo.emoji} {categoryInfo.label}</Badge>
              )}
            </div>
            <Link href={`/fragrances/${listing.fragrance.id}`} className="text-xs text-gray-500 hover:text-brand-600">{listing.fragrance.brand}</Link>
            <h1 className="text-3xl font-bold text-gray-900 mt-1 leading-tight">{listing.fragrance.name}</h1>
            {listing.fragrance.concentration && <p className="text-sm text-gray-500 mt-1">{listing.fragrance.concentration} · {listing.fragrance.year}</p>}
          </div>

          {/* Price block — main attention */}
          <div className="rounded-xl bg-gradient-to-br from-brand-50 to-orange-50 border border-brand-100 p-5">
            <p className="text-3xl font-bold text-gray-900">{formatPrice(listing.price)}</p>
            {perMl && (
              <p className="text-sm text-gray-600 mt-1">
                <span className="font-semibold text-brand-700">{perMl}</span> {t("listingPerMl")}
              </p>
            )}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">{t("listingRemainingOf")}</span>
                <span className="font-semibold text-gray-900">{listing.volumeRemainingMl} / {listing.volumeTotalMl} {t("listingMl")} ({volumePct}%)</span>
              </div>
              <div className="h-2.5 bg-white rounded-full overflow-hidden shadow-inner">
                <div className="h-full bg-gradient-to-r from-brand-500 to-orange-500 rounded-full transition-all" style={{ width: `${volumePct}%` }} />
              </div>
            </div>
          </div>

          {/* Actions */}
          {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          {isSeller ? (
            <Link href={`/listings/${id}/edit`}>
              <Button variant="outline" className="w-full">{t("listingEdit")}</Button>
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {listing.status === "ACTIVE" ? (
                <Button className="col-span-2" size="lg" loading={buying} onClick={handleBuy}>
                  {t("listingBuyFor")} {formatPrice(listing.price)}
                </Button>
              ) : (
                <Button className="col-span-2" size="lg" disabled>{statusInfo.label}</Button>
              )}
              <Link href={`/messages/${listing.seller.id}?listingId=${listing.id}`}>
                <Button variant="outline" className="w-full">{t("listingMessageSeller")}</Button>
              </Link>
              <FavoriteButton listingId={listing.id} variant="button" />
            </div>
          )}

          {/* Condition / kit */}
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="grid grid-cols-3 gap-3 text-sm">
              {[{ label: t("listingBox"), value: listing.hasBox }, { label: t("listingCap"), value: listing.hasCap }, { label: t("listingReceipt"), value: listing.hasReceipt }].map((item) => (
                <div key={item.label} className="text-center">
                  <div className={`text-2xl ${item.value ? "text-green-500" : "text-gray-300"}`}>{item.value ? "✓" : "✗"}</div>
                  <div className="text-gray-600 text-xs">{item.label}</div>
                </div>
              ))}
            </div>
            {(listing.batchCode || listing.fragrance.year) && (
              <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-sm">
                {listing.batchCode && (
                  <div>
                    <p className="text-xs text-gray-500">{t("listingBatchCode")}</p>
                    <p className="font-mono font-semibold text-gray-900">{listing.batchCode}</p>
                  </div>
                )}
                {listing.fragrance.year && (
                  <div>
                    <p className="text-xs text-gray-500">{t("listingProduced")}</p>
                    <p className="font-semibold text-gray-900">{listing.fragrance.year}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Seller card with reputation (out of 20) + sales + purchases */}
          <Link href={`/users/${listing.seller.id}`} className="block rounded-lg border border-gray-200 hover:border-brand-300 hover:bg-gray-50 transition p-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-lg shrink-0">
                {(listing.seller.profile?.displayName || listing.seller.username).charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold text-gray-900 truncate">{listing.seller.profile?.displayName || listing.seller.username}</p>
                  {listing.seller.profile?.isVerified && <span className="text-blue-500 text-xs" title={t("sellerVerified")}>✓</span>}
                </div>
                {listing.seller.profile?.city && <p className="text-xs text-gray-500 mt-0.5">📍 {listing.seller.profile.city}</p>}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              {listing.seller.profile && (
                <div className="rounded-lg bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-100 p-2">
                  <p className="text-lg font-bold text-orange-700 leading-tight">
                    {rating5to20(listing.seller.profile.rating).toFixed(1)}<span className="text-xs text-orange-500 font-normal"> / 20</span>
                  </p>
                  <p className="text-[10px] uppercase tracking-wide text-gray-500 mt-0.5">{t("sellerReputation")}</p>
                </div>
              )}
              {sellerStats?.salesCount !== undefined && (
                <div className="rounded-lg bg-gray-50 border border-gray-100 p-2">
                  <p className="text-lg font-bold text-gray-900 leading-tight">{sellerStats.salesCount}</p>
                  <p className="text-[10px] uppercase tracking-wide text-gray-500 mt-0.5">{pluralizeSales(sellerStats.salesCount, lang)}</p>
                </div>
              )}
              {sellerStats?.purchasesCount !== undefined && (
                <div className="rounded-lg bg-gray-50 border border-gray-100 p-2">
                  <p className="text-lg font-bold text-gray-900 leading-tight">{sellerStats.purchasesCount}</p>
                  <p className="text-[10px] uppercase tracking-wide text-gray-500 mt-0.5">{pluralizePurchases(sellerStats.purchasesCount, lang)}</p>
                </div>
              )}
              {sellerCreated && (
                <div className="rounded-lg bg-gray-50 border border-gray-100 p-2">
                  <p className="text-lg font-bold text-gray-900 leading-tight">{memberSince(sellerCreated, lang)}</p>
                  <p className="text-[10px] uppercase tracking-wide text-gray-500 mt-0.5">{t("sellerOnSite")}</p>
                </div>
              )}
            </div>
          </Link>

          {/* Description */}
          {listing.description && (
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">{t("listingDescription")}</h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{listing.description}</p>
            </div>
          )}

          {/* Split participation — only for SPLIT type */}
          {listing.type === "SPLIT" && (
            <SplitParticipationPanel
              listingId={listing.id}
              sellerId={listing.seller.id}
              volumeTotalMl={listing.volumeTotalMl}
            />
          )}
        </div>
      </div>

      {/* RELATED: same fragrance */}
      {sameFragrance.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t("relatedSameFragrance")}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {sameFragrance.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </section>
      )}

      {/* RELATED: by seller */}
      {bySeller.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t("relatedBySeller")}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {bySeller.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </section>
      )}

      {/* RELATED: similar fragrances */}
      {similar.length > 0 && (
        <section className="mt-10 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t("relatedSimilar")}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <Link key={s.id} href={`/fragrances/${s.id}`} className="rounded-lg border border-gray-200 bg-white p-4 hover:border-brand-400 hover:shadow-sm transition">
                <p className="text-xs text-gray-500">{s.brand}</p>
                <p className="font-semibold text-gray-900 mt-1">{s.name}</p>
                {s.concentration && <Badge variant="brand" className="mt-2">{s.concentration}</Badge>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
