import { Queue, Worker } from "bullmq";
import { config } from "../config";

const connection = { url: config.redis.url };

export const mediaQueue = new Queue("media", { connection });
export const emailQueue = new Queue("email", { connection });
export const ratingQueue = new Queue("rating", { connection });
export const fragranticaQueue = new Queue("fragrantica", { connection });
export const perfumapiQueue = new Queue("perfumapi", { connection });
export const embeddingQueue = new Queue("embedding", { connection });

export interface FragranticaJob {
  fragranceId: string;
  brand: string;
  name: string;
  locale?: "en" | "ru" | "ro";
}

export interface PerfumapiJob {
  fragranceId: string;
  brand: string;
  name: string;
}

export interface EmbeddingJob {
  fragranceId: string;
}

/** Enqueue a Fragrantica notes scrape (idempotent in worker). */
export async function enqueueFragranticaScrape(job: FragranticaJob) {
  await fragranticaQueue.add("scrape", job, {
    attempts: 2,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 3600, count: 100 },
    removeOnFail: { age: 86400, count: 50 },
  });
}

/** Enqueue a PerfumAPI description lookup (no-op in worker when env not set). */
export async function enqueuePerfumapiFetch(job: PerfumapiJob) {
  await perfumapiQueue.add("fetch", job, {
    attempts: 2,
    backoff: { type: "exponential", delay: 10000 },
    removeOnComplete: { age: 3600, count: 100 },
    removeOnFail: { age: 86400, count: 50 },
  });
}

/** Enqueue an embedding refresh for one fragrance. */
export async function enqueueEmbedding(job: EmbeddingJob) {
  await embeddingQueue.add("embed", job, {
    attempts: 3,
    backoff: { type: "exponential", delay: 3000 },
    removeOnComplete: { age: 3600, count: 200 },
    removeOnFail: { age: 86400, count: 50 },
  });
}

export function startWorkers() {
  new Worker(
    "email",
    async (job) => {
      const { sendEmail } = await import("./email");
      await sendEmail(job.data);
    },
    { connection }
  );

  new Worker(
    "rating",
    async (job) => {
      const { prisma } = await import("./prisma");
      const { userId } = job.data;
      const reviews = await prisma.review.findMany({ where: { receiverId: userId } });
      if (reviews.length === 0) return;
      const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      await prisma.profile.update({
        where: { userId },
        data: { rating: avg, ratingCount: reviews.length },
      });
    },
    { connection }
  );

  new Worker<FragranticaJob>(
    "fragrantica",
    async (job) => {
      const { prisma } = await import("./prisma");
      const { fragranceId, brand, name, locale = "en" } = job.data;

      // Skip if already done successfully
      const current = await prisma.fragrance.findUnique({
        where: { id: fragranceId },
        select: { notesScrapeStatus: true, notesImageUrl: true, notesData: true },
      });
      if (current?.notesScrapeStatus === "SUCCESS" && current.notesImageUrl) return;

      await prisma.fragrance.update({
        where: { id: fragranceId },
        data: { notesScrapeStatus: "PENDING", notesScrapedAt: new Date() },
      });

      const { scrapeFragranticaNotes } = await import("./fragrantica");
      const result = await scrapeFragranticaNotes(brand, name, fragranceId, locale);

      if (result.ok && result.publicUrl && result.key) {
        // Only overwrite notesData if it's empty — keep curated data if present
        const hasExistingNotes = (() => {
          const nd = current?.notesData as { top?: string[]; middle?: string[]; base?: string[] } | null;
          return !!(nd && (nd.top?.length || nd.middle?.length || nd.base?.length));
        })();
        const scrapedHasNotes = !!(result.notes && (result.notes.top?.length || result.notes.middle?.length || result.notes.base?.length));

        await prisma.fragrance.update({
          where: { id: fragranceId },
          data: {
            notesImageKey: result.key,
            notesImageUrl: result.publicUrl,
            notesScrapeStatus: "SUCCESS",
            notesScrapedAt: new Date(),
            ...(scrapedHasNotes && !hasExistingNotes ? { notesData: result.notes as object } : {}),
          },
        });
      } else {
        await prisma.fragrance.update({
          where: { id: fragranceId },
          data: {
            notesScrapeStatus: "FAILED",
            notesScrapedAt: new Date(),
          },
        });
        console.warn(`[fragrantica] scrape failed for ${brand} ${name}: ${result.error}`);
      }
    },
    { connection, concurrency: 1 } // Chromium is heavy; serialize
  );

  new Worker<PerfumapiJob>(
    "perfumapi",
    async (job) => {
      const { fetchAndStorePerfumaDescription } = await import("./perfumapi");
      await fetchAndStorePerfumaDescription(job.data);
    },
    { connection, concurrency: 2 }
  );

  new Worker<EmbeddingJob>(
    "embedding",
    async (job) => {
      const { prisma } = await import("./prisma");
      const { embedText } = await import("./embeddings");
      const { setFragranceEmbedding } = await import("./pgvector");

      const f = await prisma.fragrance.findUnique({
        where: { id: job.data.fragranceId },
        select: { id: true, name: true, brand: true, description: true },
      });
      if (!f?.description) return;

      const corpus = `${f.brand} ${f.name}. ${f.description}`;
      const vec = await embedText(corpus);
      if (!vec) return;
      await setFragranceEmbedding(f.id, vec);
    },
    { connection, concurrency: 4 }
  );
}
