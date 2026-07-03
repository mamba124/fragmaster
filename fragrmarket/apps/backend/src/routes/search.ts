import { FastifyInstance } from "fastify";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { cacheGet, cacheSet } from "../lib/redis";

interface FragranceMatch {
  id: string;
  name: string;
  brand: string;
  concentration: string | null;
  description: string | null;
  imageUrl: string | null;
  rank: number;
}

export async function searchRoutes(app: FastifyInstance) {
  app.get("/", async (request) => {
    const q = request.query as { q?: string; type?: string; page?: string; limit?: string };
    const query = q.q?.trim() || "";
    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(50, Number(q.limit) || 20);
    const skip = (page - 1) * limit;

    if (!query) {
      const items = await prisma.listing.findMany({
        where: { status: "ACTIVE" },
        take: limit,
        skip,
        orderBy: { createdAt: "desc" },
        include: {
          fragrance: { select: { id: true, name: true, brand: true, concentration: true } },
          seller: { select: { id: true, username: true, profile: { select: { rating: true, ratingCount: true } } } },
          photos: { take: 1, orderBy: { order: "asc" } },
        },
      });
      const total = await prisma.listing.count({ where: { status: "ACTIVE" } });
      return { listings: { items, total, page, limit, pages: Math.ceil(total / limit) }, fragrances: [] };
    }

    const cacheKey = `search:${query}:${q.type || "all"}:${page}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    // Use Postgres FTS + trigram similarity for fragrance ranking
    const fragMatches = await prisma.$queryRaw<FragranceMatch[]>`
      SELECT id, name, brand, concentration::text, description, "imageUrl",
        GREATEST(
          similarity(name, ${query}),
          similarity(brand, ${query}),
          ts_rank(
            to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(description, '')),
            plainto_tsquery('simple', ${query})
          )
        )::float AS rank
      FROM fragrances
      WHERE name ILIKE ${`%${query}%`}
        OR brand ILIKE ${`%${query}%`}
        OR to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(brand, '')) @@ plainto_tsquery('simple', ${query})
        OR similarity(name, ${query}) > 0.2
        OR similarity(brand, ${query}) > 0.2
      ORDER BY rank DESC
      LIMIT 10
    `;

    const fragranceIds = fragMatches.map((f) => f.id);

    const where: Prisma.ListingWhereInput = {
      status: "ACTIVE",
      ...(q.type ? { type: q.type as Prisma.ListingWhereInput["type"] } : {}),
      OR: [
        ...(fragranceIds.length > 0 ? [{ fragranceId: { in: fragranceIds } }] : []),
        { description: { contains: query, mode: "insensitive" as const } },
      ],
    };

    const [items, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: "desc" },
        include: {
          fragrance: { select: { id: true, name: true, brand: true, concentration: true, imageUrl: true } },
          seller: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true, rating: true, ratingCount: true } } } },
          photos: { take: 1, orderBy: { order: "asc" } },
        },
      }),
      prisma.listing.count({ where }),
    ]);

    const result = {
      listings: { items, total, page, limit, pages: Math.ceil(total / limit) },
      fragrances: fragMatches.slice(0, 5),
    };
    await cacheSet(cacheKey, result, 120);
    return result;
  });
}
