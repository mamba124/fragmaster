import { prisma } from "./prisma";

const EMBEDDING_DIM = 768;

export async function bootstrapPgvector() {
  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS vector`);
  await prisma.$executeRawUnsafe(
    `ALTER TABLE fragrances ADD COLUMN IF NOT EXISTS description_embedding vector(${EMBEDDING_DIM})`
  );
  await prisma.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS fragrances_description_embedding_idx
     ON fragrances USING ivfflat (description_embedding vector_cosine_ops) WITH (lists = 100)`
  );
  console.log("pgvector ready");
}

export async function setFragranceEmbedding(fragranceId: string, embedding: number[]) {
  if (embedding.length !== EMBEDDING_DIM) {
    throw new Error(`expected ${EMBEDDING_DIM}-dim embedding, got ${embedding.length}`);
  }
  const literal = `[${embedding.join(",")}]`;
  await prisma.$executeRawUnsafe(
    `UPDATE fragrances SET description_embedding = $1::vector WHERE id = $2`,
    literal,
    fragranceId
  );
}

export interface VectorMatch {
  id: string;
  distance: number;
}

export async function vectorSearchFragrances(queryEmbedding: number[], limit = 20): Promise<VectorMatch[]> {
  const literal = `[${queryEmbedding.join(",")}]`;
  const rows = await prisma.$queryRawUnsafe<VectorMatch[]>(
    `SELECT id, description_embedding <=> $1::vector AS distance
     FROM fragrances
     WHERE description_embedding IS NOT NULL
     ORDER BY description_embedding <=> $1::vector
     LIMIT $2`,
    literal,
    limit
  );
  return rows;
}
