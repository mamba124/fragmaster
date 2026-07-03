import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/authenticate";
import { emailQueue } from "../lib/queue";
import { emailTemplates } from "../lib/email";

const createTransactionSchema = z.object({
  listingId: z.string(),
});

const updateTransactionSchema = z.object({
  status: z.enum(["COMPLETED", "CANCELLED", "DISPUTED"]),
});

export async function transactionRoutes(app: FastifyInstance) {
  app.post("/", { preHandler: [authenticate] }, async (request, reply) => {
    const body = createTransactionSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { sub } = request.user as { sub: string };

    const listing = await prisma.listing.findUnique({
      where: { id: body.data.listingId },
      include: { seller: true, fragrance: true },
    });
    if (!listing) return reply.status(404).send({ error: "Listing not found" });
    if (listing.status !== "ACTIVE") return reply.status(400).send({ error: "Listing not available" });
    if (listing.sellerId === sub) return reply.status(400).send({ error: "Cannot buy your own listing" });

    const transaction = await prisma.$transaction(async (tx) => {
      await tx.listing.update({ where: { id: listing.id }, data: { status: "RESERVED" } });
      return tx.transaction.create({
        data: {
          listingId: listing.id,
          buyerId: sub,
          sellerId: listing.sellerId,
          amount: listing.price,
        },
        include: {
          listing: { include: { fragrance: true, photos: { take: 1 } } },
          buyer: { select: { id: true, username: true, email: true } },
          seller: { select: { id: true, username: true, email: true } },
        },
      });
    });

    const buyer = await prisma.user.findUnique({ where: { id: sub } });
    if (buyer) {
      await emailQueue.add("transaction-initiated", {
        to: buyer.email,
        ...emailTemplates.transactionInitiated(buyer.username, listing.fragrance.name),
      });
    }

    return reply.status(201).send(transaction);
  });

  app.get("/", { preHandler: [authenticate] }, async (request) => {
    const { sub } = request.user as { sub: string };
    const q = request.query as { role?: string };

    const where = q.role === "seller" ? { sellerId: sub } : q.role === "buyer" ? { buyerId: sub } : { OR: [{ buyerId: sub }, { sellerId: sub }] };

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        listing: { include: { fragrance: true, photos: { take: 1 } } },
        buyer: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        seller: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
      },
    });
    return transactions;
  });

  app.get("/:id", { preHandler: [authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { sub } = request.user as { sub: string };

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        listing: { include: { fragrance: true, photos: { orderBy: { order: "asc" } } } },
        buyer: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        seller: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
      },
    });
    if (!transaction) return reply.status(404).send({ error: "Not found" });
    if (transaction.buyerId !== sub && transaction.sellerId !== sub) return reply.status(403).send({ error: "Forbidden" });
    return transaction;
  });

  app.patch("/:id", { preHandler: [authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { sub } = request.user as { sub: string };

    const body = updateTransactionSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing) return reply.status(404).send({ error: "Not found" });
    if (existing.buyerId !== sub && existing.sellerId !== sub) return reply.status(403).send({ error: "Forbidden" });

    const transaction = await prisma.$transaction(async (tx) => {
      const updated = await tx.transaction.update({ where: { id }, data: { status: body.data.status } });
      if (body.data.status === "COMPLETED") {
        await tx.listing.update({ where: { id: existing.listingId }, data: { status: "SOLD" } });
      } else if (body.data.status === "CANCELLED") {
        await tx.listing.update({ where: { id: existing.listingId }, data: { status: "ACTIVE" } });
      }
      return updated;
    });
    return transaction;
  });
}
