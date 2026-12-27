import path from "node:path";
import { fileTypeFromBuffer } from "file-type";
import { HttpError } from "../middleware/errors.js";

const videoTypesByExtension = new Map([
  [".mp4", "video/mp4"],
  [".webm", "video/webm"],
]);

export async function validateResumeFile(buffer, originalName) {
  const detected = await fileTypeFromBuffer(buffer);
  if (path.extname(originalName).toLowerCase() !== ".pdf" || detected?.mime !== "application/pdf") {
    throw new HttpError(400, "Upload a valid PDF resume");
  }
  return detected;
}

export async function validateDemoVideoFile(buffer, originalName) {
  const extension = path.extname(originalName).toLowerCase();
  const expectedMime = videoTypesByExtension.get(extension);
  const detected = await fileTypeFromBuffer(buffer);
  if (!expectedMime || detected?.mime !== expectedMime) {
    throw new HttpError(400, "Upload a valid MP4 or WebM video");
  }
  return detected;
}

export function safeOriginalFilename(value, fallback) {
  const basename = path.basename(value || "").replace(/[\\/]/g, "_").replace(/[\r\n"]/g, "").trim();
  return (basename || fallback).slice(0, 180);
}
