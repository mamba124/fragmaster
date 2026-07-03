import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { cacheGet, cacheSet } from "../lib/redis";
import { enqueueFragranticaScrape, enqueuePerfumapiFetch, enqueueEmbedding } from "../lib/queue";

const createFragranceSchema = z.object({
  name: z.string().min(1).max(200),
  brand: z.string().min(1).max(200),
  concentration: z.enum(["PARFUM", "EDP", "EDT", "EDC", "OTHER"]).optional(),
  year: z.number().int().min(1900).max(2030).optional(),
  notesData: z.object({ top: z.array(z.string()).optional(), middle: z.array(z.string()).optional(), base: z.array(z.string()).optional() }).optional(),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url().optional(),
});

export async function fragranceRoutes(app: FastifyInstance) {
  app.get("/trending", async (request) => {
    const q = request.query as { limit?: string };
    const limit = Math.min(20, Number(q.limit) || 6);

    const cacheKey = `fragrances:trending:${limit}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const items = await prisma.fragrance.findMany({
      where: { listings: { some: { status: "ACTIVE" } } },
      orderBy: { listings: { _count: "desc" } },
      take: limit,
      include: {
        _count: { select: { listings: { where: { status: "ACTIVE" } } } },
      },
    });

    await cacheSet(cacheKey, items, 300);
    return items;
  });

  app.get("/stats", async () => {
    const cacheKey = "platform:stats";
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const [sellers, completedTx, totalReviews, positiveReviews] = await Promise.all([
      prisma.user.count({ where: { sellerTransactions: { some: { status: "COMPLETED" } } } }),
      prisma.transaction.count({ where: { status: "COMPLETED" } }),
      prisma.review.count(),
      prisma.review.count({ where: { rating: { gte: 4 } } }),
    ]);

    const positivePct = totalReviews > 0 ? Math.round((positiveReviews / totalReviews) * 100) : 0;
    const result = { sellers, completedTx, positivePct, totalReviews };
    await cacheSet(cacheKey, result, 600);
    return result;
  });

  app.get("/", async (request) => {
    const query = request.query as { page?: string; limit?: string; brand?: string; concentration?: string };
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Number(query.limit) || 20);
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (query.brand) where.brand = { contains: query.brand, mode: "insensitive" };
    if (query.concentration) where.concentration = query.concentration;

    const cacheKey = `fragrances:${JSON.stringify({ where, skip, limit })}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const [items, total] = await Promise.all([
      prisma.fragrance.findMany({ where: where as object, skip, take: limit, orderBy: { name: "asc" } }),
      prisma.fragrance.count({ where: where as object }),
    ]);

    const result = { items, total, page, limit, pages: Math.ceil(total / limit) };
    await cacheSet(cacheKey, result, 300);
    return result;
  });

  app.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const fragrance = await prisma.fragrance.findUnique({
      where: { id },
      include: { listings: { where: { status: "ACTIVE" }, take: 10, include: { seller: { include: { profile: true } }, photos: { take: 1, orderBy: { order: "asc" } } } } },
    });
    if (!fragrance) return reply.status(404).send({ error: "Not found" });
    return fragrance;
  });

  app.post("/", { preHandler: [async (req, rep) => { try { await req.jwtVerify(); } catch { rep.status(401).send({ error: "Unauthorized" }); } }] }, async (request, reply) => {
    const body = createFragranceSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });
    const fragrance = await prisma.fragrance.create({ data: body.data });
    enqueueFragranticaScrape({ fragranceId: fragrance.id, brand: fragrance.brand, name: fragrance.name }).catch(() => {});
    if (!fragrance.description) {
      enqueuePerfumapiFetch({ fragranceId: fragrance.id, brand: fragrance.brand, name: fragrance.name }).catch(() => {});
    } else {
      enqueueEmbedding({ fragranceId: fragrance.id }).catch(() => {});
    }
    return reply.status(201).send(fragrance);
  });

  // Manual trigger — useful for backfilling and "preload notes" on the new-listing form
  app.post(
    "/:id/scrape-notes",
    { preHandler: [async (req, rep) => { try { await req.jwtVerify(); } catch { rep.status(401).send({ error: "Unauthorized" }); } }] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const q = request.query as { locale?: string };
      const locale: "en" | "ru" | "ro" = q.locale === "ru" || q.locale === "ro" ? q.locale : "en";
      const f = await prisma.fragrance.findUnique({ where: { id } });
      if (!f) return reply.status(404).send({ error: "Not found" });
      // Reset to PENDING so the front-end loader picks up the in-flight state
      await prisma.fragrance.update({
        where: { id },
        data: { notesScrapeStatus: "PENDING", notesScrapedAt: new Date() },
      });
      await enqueueFragranticaScrape({ fragranceId: f.id, brand: f.brand, name: f.name, locale });
      return { ok: true, queued: true, status: "PENDING" };
    }
  );
}
