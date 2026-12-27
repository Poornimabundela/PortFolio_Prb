import { Router } from "express";
import mongoose from "mongoose";
import Hobby from "../models/Hobby.js";
import Profile from "../models/Profile.js";
import Project from "../models/Project.js";
import Video from "../models/Video.js";
import { requireAdmin, requireFrontendOrigin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { deleteStoredImage, findStoredImage, isValidImageId, openStoredImageStream } from "../services/images.js";

const router = Router();
const supportedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function requireImageId(req, _res, next) {
  if (!isValidImageId(req.params.id)) return next(new HttpError(404, "Image not found"));
  next();
}

router.get("/:id", requireImageId, asyncHandler(async (req, res, next) => {
  const file = await findStoredImage(req.params.id);
  if (!file) throw new HttpError(404, "Image not found");
  const contentType = file.metadata?.contentType;
  if (!supportedImageTypes.has(contentType)) throw new HttpError(404, "Image not found");

  res.set({
    "Cache-Control": "public, max-age=31536000, immutable",
    "Content-Type": contentType,
    "Cross-Origin-Resource-Policy": "cross-origin",
    "X-Content-Type-Options": "nosniff",
  });
  const stream = openStoredImageStream(file._id.toString());
  stream.once("error", (error) => {
    if (error.codeName === "FileNotFound") return next(new HttpError(404, "Image not found"));
    if (res.headersSent) return res.destroy(error);
    next(error);
  });
  stream.pipe(res);
}));

router.delete("/:id", requireFrontendOrigin, requireAdmin, requireImageId, asyncHandler(async (req, res) => {
  const imageId = new mongoose.Types.ObjectId(req.params.id);
  const [project, hobby, profile, video] = await Promise.all([
    Project.exists({ imageId }),
    Hobby.exists({ imageId }),
    Profile.exists({ $or: [{ profileImageId: imageId }, { aboutImageId: imageId }] }),
    Video.exists({ thumbnailId: imageId }),
  ]);
  if (project || hobby || profile || video) throw new HttpError(409, "Replace or remove the image from its item before deleting it");
  if (!await deleteStoredImage(req.params.id)) throw new HttpError(404, "Image not found");
  res.status(204).end();
}));

export default router;
