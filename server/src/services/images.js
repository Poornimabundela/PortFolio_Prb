import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { fileTypeFromBuffer } from "file-type";
import { HttpError } from "../middleware/errors.js";

const supportedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export function isValidImageId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

function getBucket() {
  const database = mongoose.connection.db;
  if (!database) throw new HttpError(503, "Image storage is unavailable");
  return new mongoose.mongo.GridFSBucket(database, { bucketName: "images" });
}

export async function uploadStoredImage(buffer) {
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !supportedImageTypes.has(detected.mime)) {
    throw new HttpError(400, "Upload a valid JPG, PNG, or WebP image");
  }

  const bucket = getBucket();
  return new Promise((resolve, reject) => {
    if (process.env.NODE_ENV !== "production") {
      console.info("[image-flow] GridFS write started", {
        bucket: "images",
        bytes: buffer.length,
        contentType: detected.mime,
      });
    }
    const stream = bucket.openUploadStream(`portfolio-${randomUUID()}.${detected.ext}`, {
      metadata: { contentType: detected.mime },
    });
    stream.once("error", (error) => {
      if (process.env.NODE_ENV !== "production") {
        console.error("[image-flow] GridFS write failed", { message: error.message });
      }
      reject(error);
    });
    stream.once("finish", () => resolve({
      imageId: stream.id.toString(),
      contentType: detected.mime,
    }));
    stream.end(buffer);
  });
}

export async function findStoredImage(value) {
  if (!isValidImageId(value)) return null;
  const [file] = await getBucket().find({ _id: new mongoose.Types.ObjectId(value) }).limit(1).toArray();
  return file || null;
}

export function openStoredImageStream(value) {
  return getBucket().openDownloadStream(new mongoose.Types.ObjectId(value));
}

export async function deleteStoredImage(value) {
  if (!isValidImageId(value)) return false;
  const imageId = new mongoose.Types.ObjectId(value);
  const bucket = getBucket();
  const [file] = await bucket.find({ _id: imageId }).limit(1).toArray();
  if (!file) return false;
  await bucket.delete(imageId);
  return true;
}
