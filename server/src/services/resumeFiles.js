import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { HttpError } from "../middleware/errors.js";
import { safeOriginalFilename } from "./fileValidation.js";

const objectIdPattern = /^[a-f\d]{24}$/i;

function getBucket() {
  const database = mongoose.connection.db;
  if (!database) throw new HttpError(503, "Resume storage is unavailable");
  return new mongoose.mongo.GridFSBucket(database, { bucketName: "resumes" });
}

export async function storeResume(buffer, originalName) {
  const fileName = safeOriginalFilename(originalName, "resume.pdf");
  const bucket = getBucket();
  return new Promise((resolve, reject) => {
    const stream = bucket.openUploadStream(`resume-${randomUUID()}.pdf`, {
      metadata: { contentType: "application/pdf", originalName: fileName },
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

export function isValidResumeId(value) {
  return typeof value === "string" && objectIdPattern.test(value);
}

export async function findStoredResume(value) {
  if (!isValidResumeId(value)) return null;
  const [file] = await getBucket().find({ _id: new mongoose.Types.ObjectId(value) }).limit(1).toArray();
  return file || null;
}

export function openStoredResumeStream(value) {
  return getBucket().openDownloadStream(new mongoose.Types.ObjectId(value));
}

export async function deleteStoredResume(value) {
  if (!isValidResumeId(value)) return false;
  const fileId = new mongoose.Types.ObjectId(value);
  const bucket = getBucket();
  const [file] = await bucket.find({ _id: fileId }).limit(1).toArray();
  if (!file) return false;
  await bucket.delete(fileId);
  return true;
}
