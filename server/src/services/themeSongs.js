import path from "node:path";
import mongoose from "mongoose";
import { fileTypeFromBuffer } from "file-type";
import { HttpError } from "../middleware/errors.js";
import { safeOriginalFilename } from "./fileValidation.js";

const objectIdPattern = /^[a-f\d]{24}$/i;

function getBucket() {
  const database = mongoose.connection.db;
  if (!database) throw new HttpError(503, "Theme song storage is unavailable");
  return new mongoose.mongo.GridFSBucket(database, { bucketName: "songs" });
}

export async function storeThemeSong(buffer, originalName) {
  const detected = await fileTypeFromBuffer(buffer);
  if (path.extname(originalName).toLowerCase() !== ".mp3" || detected?.mime !== "audio/mpeg") {
    throw new HttpError(400, "Upload a valid MP3 theme song");
  }
  const fileName = safeOriginalFilename(originalName, "theme-song.mp3");
  const bucket = getBucket();
  return new Promise((resolve, reject) => {
    const stream = bucket.openUploadStream(`theme-song-${Date.now()}.mp3`, {
      metadata: { contentType: "audio/mpeg", originalName: fileName },
    });
    stream.once("error", reject);
    stream.once("finish", () => resolve({
      fileId: stream.id.toString(),
      fileName,
      uploadedAt: new Date(),
    }));
    stream.end(buffer);
  });
}

export function isValidThemeSongId(value) {
  return typeof value === "string" && objectIdPattern.test(value);
}

export async function findStoredThemeSong(value) {
  if (!isValidThemeSongId(value)) return null;
  const [file] = await getBucket().find({ _id: new mongoose.Types.ObjectId(value) }).limit(1).toArray();
  return file || null;
}

export function openStoredThemeSongStream(value) {
  return getBucket().openDownloadStream(new mongoose.Types.ObjectId(value));
}

export async function deleteStoredThemeSong(value) {
  if (!isValidThemeSongId(value)) return false;
  const songId = new mongoose.Types.ObjectId(value);
  const bucket = getBucket();
  const [file] = await bucket.find({ _id: songId }).limit(1).toArray();
  if (!file) return false;
  await bucket.delete(songId);
  return true;
}
