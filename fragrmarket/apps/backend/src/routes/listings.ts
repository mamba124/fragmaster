import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/authenticate";
import { enqueueFragranticaScrape, enqueuePerfumapiFetch } from "../lib/queue";

const listingSelect = {
  id: true,
  type: true,
  status: true,
  category: true,
  volumeTotalMl: true,
  volumeRemainingMl: true,
  price: true,
  batchCode: true,
  hasBox: true,
  hasCap: true,
  hasReceipt: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  fragrance: { select: { id: true, name: true, brand: true, concentration: true, year: true, imageUrl: true } },
  seller: { select: { id: true, username: true, createdAt: true, profile: { select: { displayName: true, avatarUrl: true, rating: true, ratingCount: true, city: true, isVerified: true } } } },
  photos: { orderBy: { order: "asc" as const }, select: { id: true, url: true, order: true } },
};

const createListingSchema = z.object({
  type: z.enum(["BOTTLE_REMAINDER", "SPLIT", "DECANT"]),
  category: z.enum(["SPLIT", "BOTTLE", "NEW_MICA", "DECANT", "RARITY", "DISCONTINUED"]).optional(),
  volumeTotalMl: z.number().int().positive(),
  volumeRemainingMl: z.number().int().positive(),
  price: z.number().positive(),
  fragranceId: z.string(),
  batchCode: z.string().optional(),
  hasBox: z.boolean().default(false),
  hasCap: z.boolean().default(true),
  hasReceipt: z.boolean().default(false),
  description: z.string().max(2000).optional(),
});

const updateListingSchema = createListingSchema.partial().extend({
  status: z.enum(["ACTIVE", "RESERVED", "SOLD", "ARCHIVED"]).optional(),
});

export async function listingRoutes(app: FastifyInstance) {
  app.get("/", async (request) => {
    const q = request.query as Record<string, string>;
    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(50, Number(q.limit) || 20);
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { status: "ACTIVE" };
    if (q.type) where.type = q.type;
    const fragranceFilter: Record<string, unknown> = {};
    if (q.brand) fragranceFilter.brand = { contains: q.brand, mode: "insensitive" };
    if (q.concentration) fragranceFilter.concentration = q.concentration;
    if (q.year) fragranceFilter.year = Number(q.year);
    if (Object.keys(fragranceFilter).length) where.fragrance = fragranceFilter;
    if (q.fragranceId) where.fragranceId = q.fragranceId;

    if (q.sellerUsername) {
      where.seller = {
        OR: [
          { username: { contains: q.sellerUsername, mode: "insensitive" } },
          { profile: { displayName: { contains: q.sellerUsername, mode: "insensitive" } } },
        ],
      };
    }

    if (q.minPrice || q.maxPrice) {
      where.price = {};
      if (q.minPrice) (where.price as Record<string, number>).gte = Number(q.minPrice);
      if (q.maxPrice) (where.price as Record<string, number>).lte = Number(q.maxPrice);
    }
    if (q.hasBox === "true") where.hasBox = true;
    if (q.hasReceipt === "true") where.hasReceipt = true;
    if (q.minVolume || q.maxVolume) {
      where.volumeRemainingMl = {};
      if (q.minVolume) (where.volumeRemainingMl as Record<string, number>).gte = Number(q.minVolume);
      if (q.maxVolume) (where.volumeRemainingMl as Record<string, number>).lte = Number(q.maxVolume);
    }
    if (q.minTotalVolume || q.maxTotalVolume) {
      where.volumeTotalMl = {};
      if (q.minTotalVolume) (where.volumeTotalMl as Record<string, number>).gte = Number(q.minTotalVolume);
      if (q.maxTotalVolume) (where.volumeTotalMl as Record<string, number>).lte = Number(q.maxTotalVolume);
    }

    const orderBy: Record<string, string> = {};
    if (q.sort === "price_asc") orderBy.price = "asc";
    else if (q.sort === "price_desc") orderBy.price = "desc";
    else orderBy.createdAt = "desc";

    // Fill-pct filter is computed in SQL via raw expression; do it after fetch for simplicity
    const minFill = q.minFillPct ? Number(q.minFillPct) : null;
    const maxFill = q.maxFillPct ? Number(q.maxFillPct) : null;

    if (minFill !== null || maxFill !== null) {
      const allItems = await prisma.listing.findMany({ where: where as object, orderBy: orderBy as object, select: listingSelect });
      const filtered = allItems.filter((l) => {
        if (!l.volumeTotalMl) return true;
        const pct = (l.volumeRemainingMl / l.volumeTotalMl) * 100;
        if (minFill !== null && pct < minFill) return false;
        if (maxFill !== null && pct > maxFill) return false;
        return true;
      });
      const total = filtered.length;
      const items = filtered.slice(skip, skip + limit);
      return { items, total, page, limit, pages: Math.ceil(total / limit) };
    }

    const [items, total] = await Promise.all([
      prisma.listing.findMany({ where: where as object, skip, take: limit, orderBy: orderBy as object, select: listingSelect }),
      prisma.listing.count({ where: where as object }),
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  });

  app.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const listing = await prisma.listing.findUnique({ where: { id }, select: listingSelect });
    if (!listing) return reply.status(404).send({ error: "Not found" });
    return listing;
  });

  app.post("/", { preHandler: [authenticate] }, async (request, reply) => {
    const body = createListingSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { sub } = request.user as { sub: string };
    const fragrance = await prisma.fragrance.findUnique({ where: { id: body.data.fragranceId } });
    if (!fragrance) return reply.status(404).send({ error: "Fragrance not found" });

    const listing = await prisma.listing.create({
      data: { ...body.data, sellerId: sub },
      select: listingSelect,
    });

    // Best-effort: enqueue Fragrantica notes scrape if not already done
    if (!fragrance.notesImageUrl && fragrance.notesScrapeStatus !== "PENDING") {
      enqueueFragranticaScrape({ fragranceId: fragrance.id, brand: fragrance.brand, name: fragrance.name }).catch(() => {});
    }

    // Best-effort: enqueue PerfumAPI description fetch if description missing
    if (!fragrance.description) {
      enqueuePerfumapiFetch({ fragranceId: fragrance.id, brand: fragrance.brand, name: fragrance.name }).catch(() => {});
    }

    return reply.status(201).send(listing);
  });

  app.patch("/:id", { preHandler: [authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { sub } = request.user as { sub: string };

    const existing = await prisma.listing.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: "Not found" });
    if (existing.sellerId !== sub) return reply.status(403).send({ error: "Forbidden" });

    const body = updateListingSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const listing = await prisma.listing.update({ where: { id }, data: body.data, select: listingSelect });
    return listing;
  });

  app.delete("/:id", { preHandler: [authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { sub } = request.user as { sub: string };

    const existing = await prisma.listing.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: "Not found" });
    if (existing.sellerId !== sub) return reply.status(403).send({ error: "Forbidden" });

    await prisma.listing.update({ where: { id }, data: { status: "ARCHIVED" } });
    return { ok: true };
  });

  app.get("/user/:userId", async (request) => {
    const { userId } = request.params as { userId: string };
    const q = request.query as { status?: string };
    const where: Record<string, unknown> = { sellerId: userId };
    if (q.status) where.status = q.status;

    const listings = await prisma.listing.findMany({
      where: where as object,
      orderBy: { createdAt: "desc" },
      select: listingSelect,
    });
    return listings;
  });
}
