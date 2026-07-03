import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";

import { config } from "./config";
import { redis } from "./lib/redis";
import { startWorkers } from "./lib/queue";
import { bootstrapPgvector } from "./lib/pgvector";

import { authRoutes } from "./routes/auth";
import { fragranceRoutes } from "./routes/fragrances";
import { listingRoutes } from "./routes/listings";
import { userRoutes } from "./routes/users";
import { reviewRoutes } from "./routes/reviews";
import { transactionRoutes } from "./routes/transactions";
import { mediaRoutes } from "./routes/media";
import { messageRoutes } from "./routes/messages";
import { splitRoutes } from "./routes/splits";
import { favoriteRoutes } from "./routes/favorites";
import { searchRoutes } from "./routes/search";
import { aiRoutes } from "./routes/ai";

const app = Fastify({ logger: false });

async function bootstrap() {
  // Connect Redis early so rate-limit and cache work from the start
  try {
    await redis.connect();
    console.log("Redis connected");
  } catch {
    console.warn("Redis not available — caching, queues, and rate limiting will be degraded");
  }

  await app.register(helmet, { contentSecurityPolicy: false });

  await app.register(cors, {
    origin: config.frontendUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  });

  await app.register(cookie);

  await app.register(jwt, { secret: config.jwt.secret });

  await app.register(multipart, { limits: { fileSize: 20 * 1024 * 1024 } });

  // In dev we use an in-memory rate-limiter (no Redis round-trip per request).
  // Production uses Redis for distributed limiting across instances.
  await app.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
    redis: config.nodeEnv === "production" && redis.status === "ready" ? redis : undefined,
    keyGenerator: (req) => req.ip,
    errorResponseBuilder: () => ({ error: "Too many requests, slow down" }),
  });

  await app.register(authRoutes, { prefix: "/api/auth" });
  await app.register(fragranceRoutes, { prefix: "/api/fragrances" });
  await app.register(listingRoutes, { prefix: "/api/listings" });
  await app.register(userRoutes, { prefix: "/api/users" });
  await app.register(reviewRoutes, { prefix: "/api/reviews" });
  await app.register(transactionRoutes, { prefix: "/api/transactions" });
  await app.register(mediaRoutes, { prefix: "/api/media" });
  await app.register(messageRoutes, { prefix: "/api/messages" });
  await app.register(splitRoutes, { prefix: "/api/splits" });
  await app.register(favoriteRoutes, { prefix: "/api/favorites" });
  await app.register(searchRoutes, { prefix: "/api/search" });
  await app.register(aiRoutes, { prefix: "/api/ai" });

  app.get("/", async () => ({
    name: "Osmotekamd API",
    version: "1.0.0",
    docs: {
      health: "/health",
      listings: "/api/listings",
      fragrances: "/api/fragrances",
      search: "/api/search?q=sauvage",
      auth: { register: "POST /api/auth/register", login: "POST /api/auth/login" },
    },
  }));

  app.get("/health", async () => ({ status: "ok", timestamp: new Date().toISOString() }));

  try {
    await bootstrapPgvector();
  } catch (err) {
    console.warn("pgvector bootstrap failed; AI vector search will be unavailable:", (err as Error).message);
  }

  startWorkers();

  await app.listen({ port: config.port, host: "0.0.0.0" });
  console.log(`Osmotekamd API running on http://0.0.0.0:${config.port}`);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
