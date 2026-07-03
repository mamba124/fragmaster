import { config } from "../config";
import { prisma } from "./prisma";
import { enqueueEmbedding, PerfumapiJob } from "./queue";

interface PerfumaResult {
  id?: string;
  name?: string;
  brand?: string;
  description?: string;
  longevity?: string;
  sillage?: string;
  rating?: number;
  vote_count?: number;
  notes?: { top?: string[]; middle?: string[]; base?: string[] };
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function pickBestMatch(results: PerfumaResult[], brand: string, name: string): PerfumaResult | null {
  if (!results.length) return null;
  const targetBrand = normalize(brand);
  const targetName = normalize(name);

  let best: { item: PerfumaResult; score: number } | null = null;
  for (const item of results) {
    const itemBrand = normalize(item.brand || "");
    const itemName = normalize(item.name || "");
    let score = 0;
    if (itemBrand === targetBrand) score += 3;
    else if (itemBrand.includes(targetBrand) || targetBrand.includes(itemBrand)) score += 1;
    if (itemName === targetName) score += 3;
    else if (itemName.includes(targetName) || targetName.includes(itemName)) score += 1;
    if (!best || score > best.score) best = { item, score };
  }
  return best && best.score >= 2 ? best.item : null;
}

export async function fetchAndStorePerfumaDescription(job: PerfumapiJob) {
  if (!config.perfumapi.url) return;

  const { brand, name, fragranceId } = job;
  const query = encodeURIComponent(`${brand} ${name}`);
  const url = `${config.perfumapi.url.replace(/\/$/, "")}/perfumes/search/${query}`;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (config.perfumapi.token) headers.Authorization = `Bearer ${config.perfumapi.token}`;

  let results: PerfumaResult[];
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) {
      console.warn(`[perfumapi] ${res.status} for ${brand} ${name}`);
      return;
    }
    const json = (await res.json()) as PerfumaResult[] | { data?: PerfumaResult[] };
    results = Array.isArray(json) ? json : json.data || [];
  } catch (err) {
    console.warn(`[perfumapi] fetch failed for ${brand} ${name}: ${(err as Error).message}`);
    return;
  }

  const match = pickBestMatch(results, brand, name);
  if (!match?.description) return;

  await prisma.fragrance.update({
    where: { id: fragranceId },
    data: { description: match.description },
  });

  await enqueueEmbedding({ fragranceId });
}
