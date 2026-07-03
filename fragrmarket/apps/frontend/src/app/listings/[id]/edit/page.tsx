"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { listingsApi, mediaApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { CATEGORY_KEYS, useListingCategoryBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import type { Listing } from "@/types";

const editSchema = z.object({
  status: z.enum(["ACTIVE", "RESERVED", "SOLD", "ARCHIVED"]),
  category: z.enum(["SPLIT", "BOTTLE", "NEW_MICA", "DECANT", "RARITY", "DISCONTINUED"]).optional().or(z.literal("")),
  price: z.coerce.number().positive(),
  volumeRemainingMl: z.coerce.number().int().positive(),
  description: z.string().max(2000).optional(),
  hasBox: z.boolean(),
  hasCap: z.boolean(),
  hasReceipt: z.boolean(),
});

type EditValues = z.infer<typeof editSchema>;

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const categoryBadge = useListingCategoryBadge();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EditValues>({
    resolver: zodResolver(editSchema),
  });

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    listingsApi.get(id).then(({ data }) => {
      if (data.seller.id !== user.id) {
        router.push(`/listings/${id}`);
        return;
      }
      setListing(data);
      reset({
        status: data.status,
        category: (data.category ?? "") as EditValues["category"],
        price: Number(data.price),
        volumeRemainingMl: data.volumeRemainingMl,
        description: data.description ?? "",
        hasBox: data.hasBox,
        hasCap: data.hasCap,
        hasReceipt: data.hasReceipt,
      });
      setLoading(false);
    }).catch(() => { setLoading(false); setError(t("listingLoadFailed")); });
  }, [id, user, router, reset, t]);

  async function onSubmit(values: EditValues) {
    try {
      setError("");
      const payload = { ...values, category: values.category || null };
      await listingsApi.update(id, payload);
      router.push(`/listings/${id}`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(typeof msg === "string" ? msg : t("listingSaveFailed"));
    }
  }

  async function deletePhoto(photoId: string) {
    if (!confirm(t("listingDeletePhotoConfirm"))) return;
    await mediaApi.deletePhoto(photoId);
    setListing((l) => (l ? { ...l, photos: l.photos.filter((p) => p.id !== photoId) } : l));
  }

  async function uploadPhoto(file: File) {
    const { data } = await mediaApi.upload(id, file);
    setListing((l) => (l ? { ...l, photos: [...l.photos, data] } : l));
  }

  async function archive() {
    if (!confirm(t("listingArchiveConfirm"))) return;
    await listingsApi.delete(id);
    router.push("/profile");
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!listing) return <div className="text-center py-20 text-gray-500">{t("listingNotFound")}</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">{t("listingEditTitle")}</h1>
      <p className="text-sm text-gray-500 mb-6">{listing.fragrance.brand} — {listing.fragrance.name}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("listingStatusLabel")}</label>
            <select {...register("status")} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="ACTIVE">{t("statusActive")}</option>
              <option value="RESERVED">{t("statusReserved")}</option>
              <option value="SOLD">{t("statusSold")}</option>
              <option value="ARCHIVED">{t("statusArchived")}</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("listingCategoryLabel")}</label>
            <select {...register("category")} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="">— {t("catNone")} —</option>
              {CATEGORY_KEYS.map((k) => {
                const b = categoryBadge(k);
                return b ? <option key={k} value={k}>{b.emoji} {b.label}</option> : null;
              })}
            </select>
          </div>
          <Input label={t("listingPriceLabel")} type="number" error={errors.price?.message} {...register("price")} />
          <Input label={t("listingRemaining")} type="number" error={errors.volumeRemainingMl?.message} {...register("volumeRemainingMl")} />
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("listingDescription")}</label>
            <textarea {...register("description")} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("hasBox")} className="accent-brand-600" />{t("listingWithBox")}</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("hasCap")} className="accent-brand-600" />{t("listingWithCap")}</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("hasReceipt")} className="accent-brand-600" />{t("listingWithReceipt")}</label>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="font-semibold text-gray-800 mb-3">{t("listingPhotos")}</h2>
          <div className="flex flex-wrap gap-3">
            {listing.photos.map((p) => (
              <div key={p.id} className="relative h-24 w-24 rounded-lg overflow-hidden bg-gray-100">
                <img src={p.url} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => deletePhoto(p.id)} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-500 text-white text-xs">×</button>
              </div>
            ))}
            <label className="h-24 w-24 rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-brand-400 flex items-center justify-center text-2xl cursor-pointer">
              +
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
            </label>
          </div>
        </div>

        {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

        <div className="flex gap-3">
          <Button type="submit" loading={isSubmitting} className="flex-1">{t("listingSave")}</Button>
          <Button type="button" variant="danger" onClick={archive}>{t("listingArchive")}</Button>
        </div>
      </form>
    </div>
  );
}
