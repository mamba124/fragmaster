"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createListingSchema, type CreateListingValues } from "@/lib/schemas";
import { listingsApi, fragrancesApi, mediaApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT, useLang } from "@/lib/i18n";
import { CATEGORY_KEYS, useListingCategoryBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Fragrance } from "@/types";

export default function NewListingPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const lang = useLang();
  const categoryBadge = useListingCategoryBadge();
  const [fragrances, setFragrances] = useState<Fragrance[]>([]);
  const [fragSearch, setFragSearch] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notesStatus, setNotesStatus] = useState<"idle" | "pending" | "ready" | "failed">("idle");
  const fileRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<CreateListingValues>({
    resolver: zodResolver(createListingSchema),
    defaultValues: { type: "BOTTLE_REMAINDER", hasBox: false, hasCap: true, hasReceipt: false },
  });

  const selectedFragId = watch("fragranceId");

  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  useEffect(() => {
    fragrancesApi.list({ limit: 100 }).then(({ data }) => setFragrances(data.items)).catch(() => {});
  }, []);

  const filtered = fragrances.filter((f) =>
    !fragSearch || `${f.brand} ${f.name}`.toLowerCase().includes(fragSearch.toLowerCase())
  ).slice(0, 20);

  const selectedFragranceObj = fragrances.find((f) => f.id === selectedFragId);

  // Cancel any running poll when fragrance selection changes
  useEffect(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    setNotesStatus("idle");
    if (!selectedFragranceObj) return;
    if (selectedFragranceObj.notesImageUrl && selectedFragranceObj.notesScrapeStatus === "SUCCESS") {
      setNotesStatus("ready");
    }
    return () => {
      if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    };
  }, [selectedFragId, selectedFragranceObj]);

  async function preloadNotes() {
    if (!selectedFragId) return;
    setNotesStatus("pending");
    try {
      await fragrancesApi.scrapeNotes(selectedFragId, lang);
    } catch {
      setNotesStatus("failed");
      return;
    }
    // Poll fragrance status every 4s for up to 2 minutes
    let attempts = 0;
    pollRef.current = setInterval(async () => {
      attempts++;
      try {
        const { data } = await fragrancesApi.get(selectedFragId);
        // Refresh local copy so UI re-renders
        setFragrances((prev) => prev.map((f) => f.id === selectedFragId ? { ...f, ...data } : f));
        if (data.notesScrapeStatus === "SUCCESS" && data.notesImageUrl) {
          setNotesStatus("ready");
          if (pollRef.current) clearInterval(pollRef.current);
        } else if (data.notesScrapeStatus === "FAILED" || attempts > 30) {
          setNotesStatus("failed");
          if (pollRef.current) clearInterval(pollRef.current);
        }
      } catch { /* keep polling */ }
    }, 4000);
  }

  async function onSubmit(values: CreateListingValues) {
    try {
      setError("");
      const payload = { ...values, category: values.category || undefined };
      const { data: listing } = await listingsApi.create(payload);

      if (photos.length > 0) {
        setUploading(true);
        for (const photo of photos) {
          await mediaApi.upload(listing.id, photo);
        }
      }

      router.push(`/listings/${listing.id}`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(typeof msg === "string" ? msg : t("listingCreateFailed"));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{t("listingNew")}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800">{t("listingFragrance")}</h2>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("listingSearchFragrance")}</label>
            <input value={fragSearch} onChange={(e) => setFragSearch(e.target.value)} placeholder={t("listingSearchPlaceholder")} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 mb-2" />
            <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
              {filtered.map((f) => (
                <button key={f.id} type="button" onClick={() => { setValue("fragranceId", f.id); setFragSearch(`${f.brand} — ${f.name}`); }} className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${selectedFragId === f.id ? "bg-brand-50 text-brand-700" : ""}`}>
                  <span className="font-medium">{f.brand}</span> — {f.name} {f.concentration && <span className="text-gray-400">· {f.concentration}</span>}
                </button>
              ))}
              {filtered.length === 0 && <p className="px-3 py-3 text-sm text-gray-400">{t("listingNothingFound")}</p>}
            </div>
            {errors.fragranceId && <p className="text-xs text-red-500 mt-1">{errors.fragranceId.message}</p>}
            <input type="hidden" {...register("fragranceId")} />
          </div>

          {selectedFragId && (
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 font-medium">
                    {selectedFragranceObj?.brand} — {selectedFragranceObj?.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {notesStatus === "ready" && <span className="text-emerald-600">{t("preloadNotesReady")}</span>}
                    {notesStatus === "pending" && <span className="text-amber-600">⏳ {t("preloadNotesPending")}</span>}
                    {notesStatus === "failed" && <span className="text-red-600">{t("preloadNotesFailed")}</span>}
                    {notesStatus === "idle" && <span className="text-gray-400">Fragrantica</span>}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={notesStatus === "pending"}
                  disabled={notesStatus === "ready"}
                  onClick={preloadNotes}
                >
                  ✨ {t("preloadNotes")}
                </Button>
              </div>
              {selectedFragranceObj?.notesImageUrl && notesStatus !== "idle" && (
                <img
                  src={selectedFragranceObj.notesImageUrl}
                  alt="Fragrantica notes"
                  className="mt-3 w-full max-w-md rounded border border-gray-200"
                />
              )}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800">{t("listingDetails")}</h2>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">{t("filterType")}</label>
            <div className="flex gap-3">
              {(["BOTTLE_REMAINDER", "SPLIT", "DECANT"] as const).map((tp) => (
                <label key={tp} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" value={tp} {...register("type")} className="accent-brand-600" />
                  <span className="text-sm">{tp === "BOTTLE_REMAINDER" ? t("typeBottle") : tp === "SPLIT" ? t("typeSplit") : t("typeDecant")}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">{t("listingCategoryLabel")}</label>
            <select {...register("category")} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
              <option value="">— {t("catNone")} —</option>
              {CATEGORY_KEYS.map((k) => {
                const b = categoryBadge(k);
                return b ? <option key={k} value={k}>{b.emoji} {b.label}</option> : null;
              })}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label={t("listingTotalVolume")} type="number" error={errors.volumeTotalMl?.message} {...register("volumeTotalMl")} />
            <Input label={t("listingRemaining")} type="number" error={errors.volumeRemainingMl?.message} {...register("volumeRemainingMl")} />
          </div>
          <Input label={t("listingPriceLabel")} type="number" error={errors.price?.message} {...register("price")} />
          <Input label={t("listingBatchOpt")} placeholder={t("listingBatchCodePlaceholder")} {...register("batchCode")} />
          <div className="flex gap-6">
            {[{ name: "hasBox" as const, label: t("listingWithBox") }, { name: "hasCap" as const, label: t("listingWithCap") }, { name: "hasReceipt" as const, label: t("listingWithReceipt") }].map((f) => (
              <label key={f.name} className="flex items-center gap-2 cursor-pointer text-sm">
                <input type="checkbox" {...register(f.name)} className="accent-brand-600 h-4 w-4" />
                {f.label}
              </label>
            ))}
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">{t("listingDescOpt")}</label>
            <textarea {...register("description")} rows={3} placeholder={t("listingDescPlaceholder")} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-800">{t("listingPhotos")}</h2>
          <div className="flex flex-wrap gap-3">
            {photos.map((f, i) => (
              <div key={i} className="relative h-20 w-20 rounded-lg overflow-hidden bg-gray-100">
                <img src={URL.createObjectURL(f)} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))} className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">×</button>
              </div>
            ))}
            <button type="button" onClick={() => fileRef.current?.click()} className="h-20 w-20 rounded-lg border-2 border-dashed border-gray-300 text-gray-400 hover:border-brand-400 hover:text-brand-500 transition-colors flex items-center justify-center text-2xl">+</button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { if (e.target.files) setPhotos((ps) => [...ps, ...Array.from(e.target.files!)].slice(0, 10)); }} />
          <p className="text-xs text-gray-400">{t("listingPhotoNote")}</p>
        </div>

        {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

        <Button type="submit" className="w-full" size="lg" loading={isSubmitting || uploading}>
          {uploading ? t("listingUploading") : t("listingPublish")}
        </Button>
      </form>
    </div>
  );
}
