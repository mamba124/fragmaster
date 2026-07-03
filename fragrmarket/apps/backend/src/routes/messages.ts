import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/authenticate";

const sendSchema = z.object({
  receiverId: z.string(),
  content: z.string().min(1).max(2000),
  listingId: z.string().optional(),
});

export async function messageRoutes(app: FastifyInstance) {
  // List conversations (grouped by counterpart)
  app.get("/conversations", { preHandler: [authenticate] }, async (request) => {
    const { sub } = request.user as { sub: string };

    const messages = await prisma.message.findMany({
      where: { OR: [{ senderId: sub }, { receiverId: sub }] },
      orderBy: { createdAt: "desc" },
      include: {
        sender: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        receiver: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        listing: { select: { id: true, fragrance: { select: { name: true, brand: true } } } },
      },
    });

    // Group by counterpart user, keep the most recent message per conversation
    const conversations = new Map<string, typeof messages[number] & { unread: number }>();
    for (const msg of messages) {
      const counterpart = msg.senderId === sub ? msg.receiverId : msg.senderId;
      const existing = conversations.get(counterpart);
      if (!existing) {
        conversations.set(counterpart, { ...msg, unread: 0 });
      }
      if (msg.receiverId === sub && !msg.read) {
        const conv = conversations.get(counterpart)!;
        conv.unread += 1;
      }
    }

    return Array.from(conversations.values()).map((c) => ({
      lastMessage: { id: c.id, content: c.content, createdAt: c.createdAt, senderId: c.senderId, read: c.read },
      counterpart: c.senderId === sub ? c.receiver : c.sender,
      listing: c.listing,
      unread: c.unread,
    }));
  });

  // Thread with a specific user
  app.get("/thread/:userId", { preHandler: [authenticate] }, async (request) => {
    const { sub } = request.user as { sub: string };
    const { userId } = request.params as { userId: string };

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: sub, receiverId: userId },
          { senderId: userId, receiverId: sub },
        ],
      },
      orderBy: { createdAt: "asc" },
      include: {
        sender: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        listing: { select: { id: true, fragrance: { select: { name: true, brand: true } } } },
      },
    });

    // Mark received messages as read
    await prisma.message.updateMany({
      where: { senderId: userId, receiverId: sub, read: false },
      data: { read: true },
    });

    return messages;
  });

  app.post("/", { preHandler: [authenticate] }, async (request, reply) => {
    const body = sendSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { sub } = request.user as { sub: string };
    if (body.data.receiverId === sub) return reply.status(400).send({ error: "Cannot message yourself" });

    const receiver = await prisma.user.findUnique({ where: { id: body.data.receiverId } });
    if (!receiver) return reply.status(404).send({ error: "Recipient not found" });

    const message = await prisma.message.create({
      data: { ...body.data, senderId: sub },
      include: {
        sender: { select: { id: true, username: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        receiver: { select: { id: true, username: true } },
      },
    });

    return reply.status(201).send(message);
  });

  app.get("/unread-count", { preHandler: [authenticate] }, async (request) => {
    const { sub } = request.user as { sub: string };
    const count = await prisma.message.count({ where: { receiverId: sub, read: false } });
    return { count };
  });
}
