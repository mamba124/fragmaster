import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { config } from "../config";

export const s3 = new S3Client({
  region: "auto",
  endpoint: config.storage.endpoint,
  credentials: {
    accessKeyId: config.storage.accessKeyId,
    secretAccessKey: config.storage.secretAccessKey,
  },
  forcePathStyle: true,
});

export async function uploadToStorage(key: string, body: Buffer, contentType: string): Promise<string> {
  await s3.send(
    new PutObjectCommand({
      Bucket: config.storage.bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return `${config.storage.publicUrl}/${key}`;
}

export async function deleteFromStorage(key: string) {
  await s3.send(
    new DeleteObjectCommand({
      Bucket: config.storage.bucketName,
      Key: key,
    })
  );
}
