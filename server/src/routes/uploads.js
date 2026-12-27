import { Router } from "express";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { imageUpload, videoUpload } from "../middleware/upload.js";
import { uploadStoredImage } from "../services/images.js";
import { validateDemoVideoFile } from "../services/fileValidation.js";
import { deleteCloudinaryVideo, uploadCloudinaryVideo } from "../services/cloudinary.js";

const router = Router();
const cloudinaryIdPattern = /^portfolio\/[A-Za-z0-9_-]+$/;

function logImageRequest(req, _res, next) {
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] request received", {
      field: "image",
      contentType: req.get("content-type") || "",
      contentLength: req.get("content-length") || "",
    });
  }
  next();
}

function logMulterImage(req, _res, next) {
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] multer parsed file", {
      received: Boolean(req.file),
      field: req.file?.fieldname || "",
      bytes: req.file?.size || 0,
      mime: req.file?.mimetype || "",
    });
  }
  next();
}

router.post("/image", requireAdmin, logImageRequest, imageUpload.single("image"), logMulterImage, asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "Choose an image to upload");
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] validating file content");
  }
  const image = await uploadStoredImage(req.file.buffer);
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] GridFS upload finished", {
      imageId: image.imageId,
      contentType: image.contentType,
    });
  }
  res.status(201).json({ imageId: image.imageId });
}));

router.post("/video", requireAdmin, videoUpload.single("video"), asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "Choose an MP4 or WebM video to upload");
  await validateDemoVideoFile(req.file.buffer, req.file.originalname);
  const uploaded = await uploadCloudinaryVideo(req.file.buffer);
  res.status(201).json(uploaded);
}));

router.delete("/video", requireAdmin, asyncHandler(async (req, res) => {
  const publicId = typeof req.body.cloudinaryPublicId === "string" ? req.body.cloudinaryPublicId : "";
  if (!cloudinaryIdPattern.test(publicId)) throw new HttpError(400, "Invalid uploaded video identifier");
  await deleteCloudinaryVideo(publicId);
  res.status(204).end();
}));

export default router;
