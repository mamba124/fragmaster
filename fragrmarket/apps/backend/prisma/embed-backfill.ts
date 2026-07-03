import { prisma } from "../src/lib/prisma";
import { bootstrapPgvector } from "../src/lib/pgvector";
import { enqueueEmbedding } from "../src/lib/queue";

async function main() {
  await bootstrapPgvector();

  const rows = await prisma.$queryRawUnsafe<{ id: string }[]>(
    `SELECT id FROM fragrances
     WHERE description IS NOT NULL AND length(description) > 0
       AND description_embedding IS NULL`
  );

  console.log(`enqueueing ${rows.length} embedding jobs`);
  for (const r of rows) {
    await enqueueEmbedding({ fragranceId: r.id });
  }
  console.log("done; workers will process from the embedding queue");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
