import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/authenticate";
import { cacheGet, cacheSet } from "../lib/redis";

const updateProfileSchema = z.object({
  displayName: z.string().max(100).optional(),
  bio: z.string().max(1000).optional(),
  city: z.string().max(100).optional(),
  avatarUrl: z.string().url().optional(),
});

export async function userRoutes(app: FastifyInstance) {
  app.get("/top-sellers", async (request) => {
    const q = request.query as { limit?: string };
    const limit = Math.min(20, Number(q.limit) || 6);

    const cacheKey = `users:top-sellers:${limit}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const sellers = await prisma.user.findMany({
      where: {
        profile: { ratingCount: { gt: 0 } },
        listings: { some: { status: "ACTIVE" } },
      },
      select: {
        id: true,
        username: true,
        createdAt: true,
        profile: { select: { displayName: true, avatarUrl: true, city: true, rating: true, ratingCount: true, isVerified: true } },
        _count: { select: { listings: { where: { status: "ACTIVE" } } } },
      },
      orderBy: [{ profile: { rating: "desc" } }, { profile: { ratingCount: "desc" } }],
      take: limit,
    });

    await cacheSet(cacheKey, sellers, 300);
    return sellers;
  });

  app.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const [user, salesCount, purchasesCount] = await Promise.all([
      prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          username: true,
          createdAt: true,
          profile: { select: { displayName: true, bio: true, avatarUrl: true, city: true, rating: true, ratingCount: true, isVerified: true } },
          _count: { select: { listings: { where: { status: "ACTIVE" } } } },
        },
      }),
      prisma.transaction.count({ where: { sellerId: id, status: "COMPLETED" } }),
      prisma.transaction.count({ where: { buyerId: id, status: "COMPLETED" } }),
    ]);
    if (!user) return reply.status(404).send({ error: "Not found" });
    return { ...user, salesCount, purchasesCount };
  });

  app.patch("/me", { preHandler: [authenticate] }, async (request, reply) => {
    const body = updateProfileSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { sub } = request.user as { sub: string };
    const profile = await prisma.profile.upsert({
      where: { userId: sub },
      update: body.data,
      create: { userId: sub, ...body.data },
    });
    return profile;
  });

  app.get("/:id/reviews", async (request) => {
    const { id } = request.params as { id: string };
    const reviews = await prisma.review.findMany({
      where: { receiverId: id },
      orderBy: { createdAt: "desc" },
      include: {
        giver: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
      },
    });
    return reviews;
  });
}
