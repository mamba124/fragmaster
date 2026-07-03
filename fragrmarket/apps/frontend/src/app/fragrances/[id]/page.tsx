"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fragrancesApi, aiApi } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { ListingCard } from "@/components/listings/ListingCard";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import type { Fragrance, Listing } from "@/types";

interface FragranceDetail extends Fragrance {
  listings: Listing[];
}

export default function FragrancePage() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const [fragrance, setFragrance] = useState<FragranceDetail | null>(null);
  const [similar, setSimilar] = useState<Fragrance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fragrancesApi.get(id).then(({ data }) => setFragrance(data)),
      aiApi.similar(id).then(({ data }) => setSimilar(data.similar || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!fragrance) return <div className="text-center py-20 text-gray-500">{t("fragNotFound")}</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="text-sm text-gray-500 mb-4 flex items-center gap-2">
        <Link href="/" className="hover:text-brand-600">{t("fragHome")}</Link>
        <span>/</span>
        <Link href="/catalog" className="hover:text-brand-600">{t("catalog")}</Link>
        <span>/</span>
        <span className="text-gray-700">{fragrance.brand}</span>
      </nav>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <p className="text-sm text-gray-500">{fragrance.brand}</p>
        <h1 className="text-3xl font-bold text-gray-900 mt-1">{fragrance.name}</h1>
        <div className="flex flex-wrap gap-2 mt-2">
          {fragrance.concentration && <Badge variant="brand">{fragrance.concentration}</Badge>}
          {fragrance.year && <Badge>{fragrance.year}</Badge>}
        </div>

        {fragrance.description && (
          <p className="text-gray-700 mt-4 leading-relaxed">{fragrance.description}</p>
        )}

        {fragrance.notesData && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(["top", "middle", "base"] as const).map((tier) => {
              const notes = fragrance.notesData?.[tier];
              if (!notes || notes.length === 0) return null;
              const label = tier === "top" ? t("fragTop") : tier === "middle" ? t("fragMiddle") : t("fragBase");
              return (
                <div key={tier} className="rounded-lg bg-gray-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
                  <p className="text-sm text-gray-800 mt-1">{notes.join(", ")}</p>
                </div>
              );
            })}
          </div>
        )}

        {(fragrance.notesImageUrl || fragrance.notesScrapeStatus === "PENDING") && (
          <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
              {t("fragNotesFromFragrantica")}
            </p>
            {fragrance.notesImageUrl ? (
              <img src={fragrance.notesImageUrl} alt="Fragrance notes pyramid" className="w-full max-w-xl mx-auto rounded shadow-sm" />
            ) : (
              <div className="flex items-center gap-3 text-sm text-gray-500 py-6 justify-center">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" />
                <span>{t("fragNotesPending")}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{t("fragActiveListings")} ({fragrance.listings.length})</h2>
        {fragrance.listings.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {fragrance.listings.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        ) : (
          <p className="text-gray-500 py-8 text-center">{t("fragNoListings")}</p>
        )}
      </section>

      {similar.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t("fragSimilar")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {similar.map((s) => (
              <Link key={s.id} href={`/fragrances/${s.id}`} className="rounded-lg border border-gray-200 p-4 hover:border-brand-500 hover:shadow-sm transition">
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
