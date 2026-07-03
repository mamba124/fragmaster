"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { transactionsApi, reviewsApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT, useLang, formatPrice, formatDateTime } from "@/lib/i18n";
import { Badge, useListingStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import type { Transaction, Review } from "@/types";

export default function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const t = useT();
  const lang = useLang();
  const statusBadge = useListingStatusBadge();
  const [tx, setTx] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState<Review | null>(null);

  useEffect(() => {
    transactionsApi.get(id).then(({ data }) => { setTx(data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  async function updateStatus(status: string) {
    setUpdating(true);
    try {
      const { data } = await transactionsApi.update(id, status);
      setTx((prev) => prev ? { ...prev, status: data.status } : prev);
    } finally {
      setUpdating(false);
    }
  }

  async function submitReview() {
    if (!tx || !user) return;
    setSubmittingReview(true);
    try {
      const receiverId = user.id === tx.buyer.id ? tx.seller.id : tx.buyer.id;
      const type = user.id === tx.buyer.id ? "SELLER" : "BUYER";
      const { data } = await reviewsApi.create({ receiverId, rating, comment: comment || undefined, type });
      setReviewSubmitted(data);
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!tx) return <div className="text-center py-20 text-gray-500">{t("txNotFound")}</div>;

  const isBuyer = user?.id === tx.buyer.id;
  const isSeller = user?.id === tx.seller.id;
  const statusInfo = statusBadge(tx.status);
  const canReview = tx.status === "COMPLETED" && (isBuyer || isSeller) && !reviewSubmitted;
  const actions: { label: string; newStatus: string; variant: "primary" | "danger" }[] = tx.status === "PENDING"
    ? [{ label: t("txMarkCompleted"), newStatus: "COMPLETED", variant: "primary" }, { label: t("txCancel"), newStatus: "CANCELLED", variant: "danger" }]
    : [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/profile" className="text-sm text-gray-500 hover:text-brand-600 mb-4 inline-block">{t("txBack")}</Link>

      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <div className="flex justify-between items-start">
          <h1 className="text-xl font-bold text-gray-900">{t("txTitle")}</h1>
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-sm text-gray-500 mb-1">{t("txListing")}</p>
          <Link href={`/listings/${tx.listing.id}`} className="font-semibold text-gray-900 hover:text-brand-600">
            {tx.listing.fragrance.brand} — {tx.listing.fragrance.name}
          </Link>
          <p className="text-2xl font-bold text-gray-900 mt-2">{formatPrice(tx.amount)}</p>
          <p className="text-xs text-gray-400 mt-1">{formatDateTime(tx.createdAt, lang)}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[{ label: t("profileBuyer"), user: tx.buyer }, { label: t("profileSeller"), user: tx.seller }].map(({ label, user: u }) => (
            <div key={label} className="rounded-lg border border-gray-200 p-3">
              <p className="text-xs text-gray-500 mb-1">{label}</p>
              <Link href={`/users/${u.id}`} className="font-medium text-gray-900 hover:text-brand-600 text-sm">
                {u.profile?.displayName || u.username}
              </Link>
            </div>
          ))}
        </div>

        {actions.length > 0 && isBuyer && (
          <div className="flex gap-3">
            {actions.map((action) => (
              <Button key={action.newStatus} variant={action.variant} loading={updating} onClick={() => updateStatus(action.newStatus)} size="sm">
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      {canReview && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mt-4">
          <h2 className="font-bold text-gray-900 mb-3">{t("txLeaveReview")}</h2>
          <div className="flex items-center gap-1 mb-3 text-2xl">
            {Array.from({ length: 5 }).map((_, i) => (
              <button key={i} type="button" onClick={() => setRating(i + 1)} className={i < rating ? "text-yellow-400" : "text-gray-300"}>
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("txReviewPlaceholder")}
            rows={3}
            maxLength={1000}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-3"
          />
          <Button loading={submittingReview} onClick={submitReview}>{t("txSubmitReview")}</Button>
        </div>
      )}

      {reviewSubmitted && (
        <p className="text-center text-green-600 text-sm mt-4">{t("txReviewSubmitted")}</p>
      )}
    </div>
  );
}
