"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { aiApi } from "@/lib/api";
import { useAuthStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface Recommendation {
  id: string;
  name: string;
  brand: string;
  reason: string;
}

export default function RecommendPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useT();
  const [description, setDescription] = useState("");
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [aiGenerated, setAiGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { router.push("/login"); return; }
    if (description.trim().length < 10) { setError(t("recommendShort")); return; }
    setLoading(true);
    setError("");
    try {
      const { data } = await aiApi.recommend(description.trim());
      setResults(data.recommendations || []);
      setAiGenerated(data.aiGenerated);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(typeof msg === "string" ? msg : t("recommendFailed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{t("recommendTitle")}</h1>
        <p className="text-gray-600 mt-2">{t("recommendSubtitle")}</p>
      </div>

      <form onSubmit={submit} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3 mb-6">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t("recommendPlaceholder")}
          rows={4}
          maxLength={500}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">{description.length}/500</span>
          <Button type="submit" loading={loading} disabled={description.trim().length < 10}>{t("recommendButton")}</Button>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </form>

      {results && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900">{t("recommendResults")}</h2>
            {aiGenerated && <Badge variant="info">{t("recommendByAi")}</Badge>}
          </div>
          {results.length === 0 ? (
            <p className="text-gray-500 text-center py-6">{t("recommendNoMatches")}</p>
          ) : (
            <div className="space-y-3">
              {results.map((r) => (
                <Link key={r.id} href={`/fragrances/${r.id}`} className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-brand-500 hover:shadow-sm transition">
                  <p className="text-sm text-gray-500">{r.brand}</p>
                  <p className="font-semibold text-gray-900 mt-0.5">{r.name}</p>
                  {r.reason && <p className="text-sm text-gray-600 mt-2 italic">«{r.reason}»</p>}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
