import { FastifyInstance } from "fastify";
import sharp from "sharp";
import ExifReader from "exifreader";
import { v4 as uuidv4 } from "uuid";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { uploadToStorage, deleteFromStorage } from "../lib/storage";
import { authenticate } from "../middleware/authenticate";

function extractExif(buffer: Buffer): Record<string, unknown> | null {
  try {
    const tags = ExifReader.load(buffer, { expanded: true });
    return {
      camera: tags.exif?.Make?.description && tags.exif?.Model?.description
        ? `${tags.exif.Make.description} ${tags.exif.Model.description}`
        : null,
      dateTaken: tags.exif?.DateTimeOriginal?.description ?? null,
      gps: tags.gps?.Latitude && tags.gps?.Longitude
        ? { lat: tags.gps.Latitude, lng: tags.gps.Longitude }
        : null,
      software: tags.exif?.Software?.description ?? null,
      width: tags.file?.["Image Width"]?.value ?? null,
      height: tags.file?.["Image Height"]?.value ?? null,
    };
  } catch {
    return null;
  }
}

export async function mediaRoutes(app: FastifyInstance) {
  app.post("/upload/:listingId", { preHandler: [authenticate] }, async (request, reply) => {
    const { listingId } = request.params as { listingId: string };
    const { sub } = request.user as { sub: string };

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return reply.status(404).send({ error: "Listing not found" });
    if (listing.sellerId !== sub) return reply.status(403).send({ error: "Forbidden" });

    const data = await request.file();
    if (!data) return reply.status(400).send({ error: "No file uploaded" });

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/heic"];
    if (!allowedTypes.includes(data.mimetype)) return reply.status(400).send({ error: "Invalid file type" });

    const chunks: Buffer[] = [];
    for await (const chunk of data.file) chunks.push(chunk);
    const buffer = Buffer.concat(chunks);

    if (buffer.length > 20 * 1024 * 1024) return reply.status(400).send({ error: "File too large (max 20MB)" });

    const exif = extractExif(buffer);
    const processed = await sharp(buffer).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();

    const key = `listings/${listingId}/${uuidv4()}.webp`;
    const url = await uploadToStorage(key, processed, "image/webp");

    const photoCount = await prisma.photo.count({ where: { listingId } });
    const photo = await prisma.photo.create({
      data: { url, key, order: photoCount, listingId, photoMeta: exif as Prisma.InputJsonValue | undefined },
    });

    return reply.status(201).send(photo);
  });

  app.delete("/photo/:photoId", { preHandler: [authenticate] }, async (request, reply) => {
    const { photoId } = request.params as { photoId: string };
    const { sub } = request.user as { sub: string };

    const photo = await prisma.photo.findUnique({ where: { id: photoId }, include: { listing: true } });
    if (!photo) return reply.status(404).send({ error: "Not found" });
    if (photo.listing.sellerId !== sub) return reply.status(403).send({ error: "Forbidden" });

    await deleteFromStorage(photo.key);
    await prisma.photo.delete({ where: { id: photoId } });

    return { ok: true };
  });
}
