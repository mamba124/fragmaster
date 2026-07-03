import { FastifyInstance } from "fastify";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { setSession, getSession, deleteSession } from "../lib/redis";
import { emailQueue } from "../lib/queue";
import { emailTemplates } from "../lib/email";
import { config } from "../config";

const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(8).max(72),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

interface JWTPayload {
  sub: string;
  email: string;
}

function signAccessToken(userId: string, email: string): string {
  return jwt.sign({ sub: userId, email } as JWTPayload, config.jwt.secret, { expiresIn: "15m" });
}

function signRefreshToken(userId: string, email: string): string {
  return jwt.sign({ sub: userId, email } as JWTPayload, config.jwt.refreshSecret, { expiresIn: "30d" });
}

function verifyRefreshToken(token: string): JWTPayload {
  return jwt.verify(token, config.jwt.refreshSecret) as JWTPayload;
}

function cookieOpts() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 30 * 24 * 3600,
  };
}

type SafeUser = {
  id: string;
  email: string;
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  rating: number;
  ratingCount: number;
};

function safeUser(user: { id: string; email: string; username: string; profile?: { displayName?: string | null; avatarUrl?: string | null; rating: number; ratingCount: number } | null }): SafeUser {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.profile?.displayName,
    avatarUrl: user.profile?.avatarUrl,
    rating: user.profile?.rating ?? 0,
    ratingCount: user.profile?.ratingCount ?? 0,
  };
}

export async function authRoutes(app: FastifyInstance) {
  app.post("/register", async (request, reply) => {
    const body = registerSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { email, username, password } = body.data;
    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (existing) {
      return reply.status(409).send({ error: existing.email === email ? "Email already in use" : "Username taken" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, username, passwordHash, profile: { create: {} } },
      include: { profile: true },
    });

    const verificationToken = randomBytes(32).toString("hex");
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        token: verificationToken,
        expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
      },
    });

    await emailQueue.add("welcome", {
      to: email,
      ...emailTemplates.welcome(username, `${config.frontendUrl}/verify-email?token=${verificationToken}`),
    });

    const accessToken = signAccessToken(user.id, user.email);
    const refreshToken = signRefreshToken(user.id, user.email);
    await setSession(user.id, refreshToken);

    reply.setCookie("refreshToken", refreshToken, cookieOpts());
    return { accessToken, user: safeUser(user) };
  });

  app.post("/login", async (request, reply) => {
    const body = loginSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { email, password } = body.data;
    const user = await prisma.user.findUnique({ where: { email }, include: { profile: true } });
    if (!user) return reply.status(401).send({ error: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return reply.status(401).send({ error: "Invalid credentials" });

    const accessToken = signAccessToken(user.id, user.email);
    const refreshToken = signRefreshToken(user.id, user.email);
    await setSession(user.id, refreshToken);

    reply.setCookie("refreshToken", refreshToken, cookieOpts());
    return { accessToken, user: safeUser(user) };
  });

  app.post("/refresh", async (request, reply) => {
    const token = request.cookies?.refreshToken;
    if (!token) return reply.status(401).send({ error: "No refresh token" });

    const userId = await getSession(token);
    if (!userId) return reply.status(401).send({ error: "Invalid or expired refresh token" });

    let payload: JWTPayload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      return reply.status(401).send({ error: "Invalid refresh token" });
    }

    await deleteSession(token);
    const accessToken = signAccessToken(payload.sub, payload.email);
    const newRefresh = signRefreshToken(payload.sub, payload.email);
    await setSession(payload.sub, newRefresh);

    reply.setCookie("refreshToken", newRefresh, cookieOpts());
    return { accessToken };
  });

  app.post("/logout", async (request, reply) => {
    const token = request.cookies?.refreshToken;
    if (token) await deleteSession(token);
    reply.clearCookie("refreshToken");
    return { ok: true };
  });

  app.get(
    "/me",
    { preHandler: [async (req, rep) => { try { await req.jwtVerify(); } catch { rep.status(401).send({ error: "Unauthorized" }); } }] },
    async (request) => {
      const { sub } = request.user as { sub: string };
      const user = await prisma.user.findUnique({ where: { id: sub }, include: { profile: true } });
      if (!user) throw new Error("User not found");
      return safeUser(user);
    }
  );

  app.post("/verify-email", async (request, reply) => {
    const body = z.object({ token: z.string() }).safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: "Invalid token" });

    const record = await prisma.emailVerificationToken.findUnique({
      where: { token: body.data.token },
      include: { user: { include: { profile: true } } },
    });
    if (!record) return reply.status(404).send({ error: "Token not found" });
    if (record.expiresAt < new Date()) {
      await prisma.emailVerificationToken.delete({ where: { id: record.id } });
      return reply.status(410).send({ error: "Token expired" });
    }

    await prisma.$transaction([
      prisma.profile.update({ where: { userId: record.userId }, data: { emailVerified: true } }),
      prisma.emailVerificationToken.delete({ where: { id: record.id } }),
    ]);

    return { ok: true, email: record.user.email };
  });

  app.post(
    "/resend-verification",
    { preHandler: [async (req, rep) => { try { await req.jwtVerify(); } catch { rep.status(401).send({ error: "Unauthorized" }); } }] },
    async (request, reply) => {
      const { sub } = request.user as { sub: string };
      const user = await prisma.user.findUnique({ where: { id: sub }, include: { profile: true } });
      if (!user) return reply.status(404).send({ error: "User not found" });
      if (user.profile?.emailVerified) return { ok: true, alreadyVerified: true };

      await prisma.emailVerificationToken.deleteMany({ where: { userId: sub } });
      const token = randomBytes(32).toString("hex");
      await prisma.emailVerificationToken.create({
        data: { userId: sub, token, expiresAt: new Date(Date.now() + 24 * 3600 * 1000) },
      });

      await emailQueue.add("verify-email", {
        to: user.email,
        ...emailTemplates.welcome(user.username, `${config.frontendUrl}/verify-email?token=${token}`),
      });

      return { ok: true };
    }
  );
}
