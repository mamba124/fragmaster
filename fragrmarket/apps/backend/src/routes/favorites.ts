import { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/authenticate";

export async function favoriteRoutes(app: FastifyInstance) {
  // List my favorites (full listing payload)
  app.get("/", { preHandler: [authenticate] }, async (request) => {
    const { sub } = request.user as { sub: string };
    const favs = await prisma.favorite.findMany({
      where: { userId: sub },
      orderBy: { createdAt: "desc" },
      include: {
        listing: {
          select: {
            id: true,
            type: true,
            status: true,
            category: true,
            volumeTotalMl: true,
            volumeRemainingMl: true,
            price: true,
            createdAt: true,
            fragrance: { select: { id: true, name: true, brand: true, concentration: true, year: true, imageUrl: true } },
            seller: { select: { id: true, username: true, createdAt: true, profile: { select: { displayName: true, avatarUrl: true, rating: true, ratingCount: true, city: true, isVerified: true } } } },
            photos: { take: 1, orderBy: { order: "asc" }, select: { id: true, url: true, order: true } },
          },
        },
      },
    });
    return favs.map((f) => f.listing);
  });

  // Just the IDs — cheap call for bulk state hydration on listing cards
  app.get("/ids", { preHandler: [authenticate] }, async (request) => {
    const { sub } = request.user as { sub: string };
    const favs = await prisma.favorite.findMany({
      where: { userId: sub },
      select: { listingId: true },
    });
    return favs.map((f) => f.listingId);
  });

  app.post("/:listingId", { preHandler: [authenticate] }, async (request, reply) => {
    const { listingId } = request.params as { listingId: string };
    const { sub } = request.user as { sub: string };

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return reply.status(404).send({ error: "Listing not found" });

    try {
      const fav = await prisma.favorite.create({
        data: { userId: sub, listingId },
      });
      return reply.status(201).send(fav);
    } catch {
      // Already favorited — idempotent
      return reply.status(200).send({ ok: true, alreadyFavorited: true });
    }
  });

  app.delete("/:listingId", { preHandler: [authenticate] }, async (request, reply) => {
    const { listingId } = request.params as { listingId: string };
    const { sub } = request.user as { sub: string };

    await prisma.favorite.deleteMany({ where: { userId: sub, listingId } });
    return reply.status(200).send({ ok: true });
  });
}
