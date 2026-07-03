import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/authenticate";
import { ratingQueue } from "../lib/queue";

const createReviewSchema = z.object({
  receiverId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  type: z.enum(["SELLER", "BUYER"]),
});

export async function reviewRoutes(app: FastifyInstance) {
  app.post("/", { preHandler: [authenticate] }, async (request, reply) => {
    const body = createReviewSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { sub } = request.user as { sub: string };
    if (sub === body.data.receiverId) return reply.status(400).send({ error: "Cannot review yourself" });

    const receiver = await prisma.user.findUnique({ where: { id: body.data.receiverId } });
    if (!receiver) return reply.status(404).send({ error: "User not found" });

    const review = await prisma.review.create({
      data: { ...body.data, giverId: sub },
      include: { giver: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } } },
    });

    await ratingQueue.add("update-rating", { userId: body.data.receiverId });

    return reply.status(201).send(review);
  });

  app.get("/", async (request) => {
    const q = request.query as { receiverId?: string; giverId?: string };
    const where: Record<string, string> = {};
    if (q.receiverId) where.receiverId = q.receiverId;
    if (q.giverId) where.giverId = q.giverId;

    const reviews = await prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        giver: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
      },
    });
    return reviews;
  });
}
