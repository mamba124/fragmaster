import { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { cacheGet, cacheSet, AI_CACHE_PREFIX } from "../lib/redis";
import { config } from "../config";
import { authenticate } from "../middleware/authenticate";
import { embedText } from "../lib/embeddings";
import { vectorSearchFragrances } from "../lib/pgvector";

const recommendSchema = z.object({
  description: z.string().min(10).max(500),
});

async function getGeminiModel() {
  if (!config.gemini.apiKey) return null;
  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
}

export async function aiRoutes(app: FastifyInstance) {
  app.post("/recommend", { preHandler: [authenticate] }, async (request, reply) => {
    const body = recommendSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { description } = body.data;
    const cacheKey = `${AI_CACHE_PREFIX}recommend:${Buffer.from(description).toString("base64")}`;

    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const fragrances = await prisma.fragrance.findMany({ take: 50 });
    const fragranceList = fragrances.map((f) => `${f.brand} ${f.name} (${f.concentration || "unknown"}) - Notes: ${JSON.stringify(f.notesData)}`).join("\n");

    const model = await getGeminiModel();

    if (!model) {
      const fallback = fragrances.slice(0, 3).map((f) => ({ id: f.id, name: f.name, brand: f.brand, reason: "Based on your description" }));
      return { recommendations: fallback, aiGenerated: false };
    }

    const prompt = `You are a fragrance expert. Based on this description: "${description}"\n\nFrom this list of available fragrances:\n${fragranceList}\n\nReturn a JSON array of up to 3 recommendations with fields: id, name, brand, reason. Only recommend from the list above.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let recommendations;
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      recommendations = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      recommendations = [];
    }

    const response = { recommendations, aiGenerated: true };
    await cacheSet(cacheKey, response, 3600);
    return response;
  });

  app.post("/search", async (request, reply) => {
    const body = z.object({ q: z.string().min(2).max(500) }).safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });
    const query = body.data.q.trim();

    const cacheKey = `${AI_CACHE_PREFIX}search:${Buffer.from(query.toLowerCase()).toString("base64")}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    let intent: { notes?: string[]; mood?: string[]; avoid?: string[]; brand?: string; exactName?: string } = {};
    const model = await getGeminiModel();
    if (model) {
      const prompt = `Extract fragrance search intent as strict JSON (no prose). Schema:
{"notes":[],"mood":[],"avoid":[],"brand":"","exactName":""}
- notes: scent notes mentioned (e.g. "oud","vanilla","vetiver")
- mood: descriptors (e.g. "winter","fresh","masculine","date night")
- avoid: notes/qualities to exclude
- brand: brand name if mentioned, else ""
- exactName: specific fragrance name if mentioned, else ""

User query: "${query}"`;
      try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) intent = JSON.parse(jsonMatch[0]);
      } catch {
        // fall through with empty intent
      }
    }

    const enrichedQuery = [
      query,
      intent.notes?.join(" "),
      intent.mood?.join(" "),
      intent.brand,
      intent.exactName,
      intent.avoid?.length ? `not ${intent.avoid.join(" not ")}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const embedding = await embedText(enrichedQuery);

    const vectorIds: string[] = [];
    if (embedding) {
      const matches = await vectorSearchFragrances(embedding, 20);
      vectorIds.push(...matches.map((m) => m.id));
    }

    const ftsTerm = intent.exactName || intent.brand || query;
    const ftsRows = await prisma.$queryRaw<{ id: string; rank: number }[]>`
      SELECT id, GREATEST(similarity(name, ${ftsTerm}), similarity(brand, ${ftsTerm}))::float AS rank
      FROM fragrances
      WHERE name ILIKE ${`%${ftsTerm}%`}
         OR brand ILIKE ${`%${ftsTerm}%`}
         OR similarity(name, ${ftsTerm}) > 0.3
         OR similarity(brand, ${ftsTerm}) > 0.3
      ORDER BY rank DESC
      LIMIT 10
    `;

    const orderedIds: string[] = [];
    const seen = new Set<string>();
    for (const row of ftsRows) {
      if (row.rank >= 0.6 && !seen.has(row.id)) {
        orderedIds.push(row.id);
        seen.add(row.id);
      }
    }
    for (const id of vectorIds) {
      if (!seen.has(id)) {
        orderedIds.push(id);
        seen.add(id);
      }
    }
    for (const row of ftsRows) {
      if (!seen.has(row.id)) {
        orderedIds.push(row.id);
        seen.add(row.id);
      }
    }

    if (orderedIds.length === 0) {
      const response = { intent, fragrances: [], listings: [] };
      await cacheSet(cacheKey, response, 300);
      return response;
    }

    const fragrances = await prisma.fragrance.findMany({
      where: { id: { in: orderedIds } },
      select: { id: true, name: true, brand: true, concentration: true, description: true, imageUrl: true },
    });
    const fragMap = new Map(fragrances.map((f) => [f.id, f]));
    const orderedFragrances = orderedIds.map((id) => fragMap.get(id)).filter(Boolean);

    const listings = await prisma.listing.findMany({
      where: { status: "ACTIVE", fragranceId: { in: orderedIds } },
      take: 20,
      select: {
        id: true,
        type: true,
        price: true,
        volumeTotalMl: true,
        volumeRemainingMl: true,
        fragrance: { select: { id: true, name: true, brand: true, imageUrl: true } },
        seller: { select: { id: true, username: true, profile: { select: { displayName: true, rating: true, ratingCount: true } } } },
        photos: { take: 1, orderBy: { order: "asc" } },
      },
    });
    listings.sort((a, b) => orderedIds.indexOf(a.fragrance.id) - orderedIds.indexOf(b.fragrance.id));

    const response = { intent, fragrances: orderedFragrances, listings };
    await cacheSet(cacheKey, response, 300);
    return response;
  });

  app.get("/similar/:fragranceId", async (request) => {
    const { fragranceId } = request.params as { fragranceId: string };
    const cacheKey = `${AI_CACHE_PREFIX}similar:${fragranceId}`;

    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const target = await prisma.fragrance.findUnique({ where: { id: fragranceId } });
    if (!target) return { similar: [] };

    const all = await prisma.fragrance.findMany({ where: { id: { not: fragranceId } }, take: 30 });

    const model = await getGeminiModel();

    if (!model) {
      const similar = all.filter((f) => f.brand === target.brand || f.concentration === target.concentration).slice(0, 3);
      const response = { similar, aiGenerated: false };
      await cacheSet(cacheKey, response, 3600);
      return response;
    }

    const prompt = `Fragrance: ${target.brand} ${target.name}, notes: ${JSON.stringify(target.notesData)}\n\nFrom these: ${all.map((f) => `${f.id}: ${f.brand} ${f.name}`).join(", ")}\n\nReturn a JSON array of up to 3 most similar fragrance IDs: ["id1","id2","id3"]`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let ids: string[] = [];
    try {
      const match = text.match(/\[[\s\S]*?\]/);
      ids = match ? JSON.parse(match[0]) : [];
    } catch {
      ids = [];
    }

    const similar = all.filter((f) => ids.includes(f.id));
    const response = { similar, aiGenerated: true };
    await cacheSet(cacheKey, response, 3600);
    return response;
  });
}
