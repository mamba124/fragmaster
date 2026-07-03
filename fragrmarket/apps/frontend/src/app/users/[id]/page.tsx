"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { usersApi, listingsApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT, useLang, formatDate } from "@/lib/i18n";
import { ListingCard } from "@/components/listings/ListingCard";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import type { Listing, Review } from "@/types";

interface PublicUser {
  id: string;
  username: string;
  createdAt: string;
  profile?: { displayName?: string; bio?: string; city?: string; rating: number; ratingCount: number; isVerified?: boolean };
  _count?: { listings: number };
}

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuthStore();
  const t = useT();
  const lang = useLang();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tab, setTab] = useState<"listings" | "reviews">("listings");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      usersApi.get(id).then(({ data }) => setUser(data)),
      listingsApi.byUser(id, { status: "ACTIVE" }).then(({ data }) => setListings(data)),
      usersApi.reviews(id).then(({ data }) => setReviews(data)),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!user) return <div className="text-center py-20 text-gray-500">{t("userNotFound")}</div>;

  const isSelf = currentUser?.id === user.id;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-2xl font-bold shrink-0">
            {(user.profile?.displayName || user.username).charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900">{user.profile?.displayName || user.username}</h1>
              {user.profile?.isVerified && <span className="text-blue-500 text-sm">{t("userVerified")}</span>}
            </div>
            <p className="text-sm text-gray-500">@{user.username}</p>
            {user.profile?.city && <p className="text-sm text-gray-500 mt-0.5">📍 {user.profile.city}</p>}
            {user.profile?.bio && <p className="text-sm text-gray-600 mt-2 max-w-lg">{user.profile.bio}</p>}
            <div className="flex gap-4 mt-3 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <span className="text-yellow-400">★</span>
                <span className="font-medium">{user.profile?.rating.toFixed(1) ?? "—"}</span>
                <span className="text-gray-400">({user.profile?.ratingCount ?? 0} {t("listingReviews")})</span>
              </div>
              <div><span className="font-medium">{user._count?.listings ?? 0}</span> {t("userActiveListings")}</div>
            </div>
          </div>
          {!isSelf && currentUser && (
            <Link href={`/messages/${user.id}`}>
              <Button variant="outline" size="sm">{t("userMessage")}</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {([["listings", `${t("userListings")} (${listings.length})`], ["reviews", `${t("userReviewsTab")} (${reviews.length})`]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key as "listings" | "reviews")} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === key ? "border-brand-600 text-brand-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "listings" ? (
        listings.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        ) : (
          <p className="text-gray-500 py-8 text-center">{t("userNoListings")}</p>
        )
      ) : reviews.length > 0 ? (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold shrink-0">
                  {(r.giver.profile?.displayName || r.giver.username).charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <Link href={`/users/${r.giver.id}`} className="font-medium text-gray-900 hover:text-brand-600 text-sm">
                      {r.giver.profile?.displayName || r.giver.username}
                    </Link>
                    <p className="text-xs text-gray-400">{formatDate(r.createdAt, lang)}</p>
                  </div>
                  <div className="flex items-center gap-0.5 mt-0.5 text-yellow-400 text-sm">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>{i < r.rating ? "★" : "☆"}</span>
                    ))}
                  </div>
                  {r.comment && <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">{r.comment}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 py-8 text-center">{t("userNoReviews")}</p>
      )}
    </div>
  );
}
