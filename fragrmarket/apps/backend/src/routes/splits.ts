import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/authenticate";

const joinSchema = z.object({
  ml: z.number().int().positive().max(1000),
  hasOwnAtomizer: z.boolean().default(false),
  claimsBottle: z.boolean().default(false),
});

const MIN_BOTTLE_CLAIM_PCT = 0.30;

export async function splitRoutes(app: FastifyInstance) {
  // List all participants for a listing (public)
  app.get("/listing/:listingId", async (request) => {
    const { listingId } = request.params as { listingId: string };
    const [participants, listing] = await Promise.all([
      prisma.splitParticipation.findMany({
        where: { listingId },
        orderBy: { createdAt: "asc" },
        include: {
          user: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        },
      }),
      prisma.listing.findUnique({ where: { id: listingId }, select: { volumeTotalMl: true, volumeRemainingMl: true, sellerId: true, type: true } }),
    ]);

    const claimedMl = participants.reduce((sum, p) => sum + p.ml, 0);
    const availableMl = Math.max(0, (listing?.volumeRemainingMl ?? 0) - claimedMl);

    return { participants, claimedMl, availableMl, listing };
  });

  // Join the split (creates a frozen participation)
  app.post("/listing/:listingId/join", { preHandler: [authenticate] }, async (request, reply) => {
    const { listingId } = request.params as { listingId: string };
    const { sub } = request.user as { sub: string };

    const body = joinSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return reply.status(404).send({ error: "Listing not found" });
    if (listing.type !== "SPLIT") return reply.status(400).send({ error: "Listing is not a split" });
    if (listing.status !== "ACTIVE") return reply.status(400).send({ error: "Listing not active" });
    if (listing.sellerId === sub) return reply.status(400).send({ error: "Cannot join your own split" });

    const existing = await prisma.splitParticipation.findUnique({
      where: { listingId_userId: { listingId, userId: sub } },
    });
    if (existing) return reply.status(409).send({ error: "Already joined" });

    const existingTotal = await prisma.splitParticipation.aggregate({
      where: { listingId },
      _sum: { ml: true },
    });
    const claimed = existingTotal._sum.ml ?? 0;
    if (claimed + body.data.ml > listing.volumeRemainingMl) {
      return reply.status(400).send({ error: "Not enough volume remaining" });
    }

    if (body.data.claimsBottle) {
      const minMl = Math.ceil(listing.volumeTotalMl * MIN_BOTTLE_CLAIM_PCT);
      if (body.data.ml < minMl) {
        return reply.status(400).send({
          error: `Bottle claim requires at least ${minMl} ml (${Math.round(MIN_BOTTLE_CLAIM_PCT * 100)}% of ${listing.volumeTotalMl} ml)`,
          minMl,
        });
      }
      const alreadyClaimed = await prisma.splitParticipation.findFirst({
        where: { listingId, claimsBottle: true },
      });
      if (alreadyClaimed) {
        return reply.status(409).send({ error: "Bottle is already claimed by another participant" });
      }
    }

    const participation = await prisma.splitParticipation.create({
      data: {
        listingId,
        userId: sub,
        ml: body.data.ml,
        hasOwnAtomizer: body.data.hasOwnAtomizer,
        claimsBottle: body.data.claimsBottle,
        frozen: true,
      },
      include: {
        user: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
      },
    });

    return reply.status(201).send(participation);
  });

  // Seller unfreezes a participation (e.g. after dialog with the buyer)
  app.patch("/:participationId/unfreeze", { preHandler: [authenticate] }, async (request, reply) => {
    const { participationId } = request.params as { participationId: string };
    const { sub } = request.user as { sub: string };

    const participation = await prisma.splitParticipation.findUnique({
      where: { id: participationId },
      include: { listing: true },
    });
    if (!participation) return reply.status(404).send({ error: "Not found" });
    if (participation.listing.sellerId !== sub) return reply.status(403).send({ error: "Only the seller can unfreeze" });

    const updated = await prisma.splitParticipation.update({
      where: { id: participationId },
      data: { frozen: false },
    });
    return updated;
  });

  // Withdraw participation (only when frozen, by participant)
  app.delete("/:participationId", { preHandler: [authenticate] }, async (request, reply) => {
    const { participationId } = request.params as { participationId: string };
    const { sub } = request.user as { sub: string };

    const participation = await prisma.splitParticipation.findUnique({ where: { id: participationId } });
    if (!participation) return reply.status(404).send({ error: "Not found" });
    if (participation.userId !== sub) return reply.status(403).send({ error: "Forbidden" });

    await prisma.splitParticipation.delete({ where: { id: participationId } });
    return { ok: true };
  });
}
