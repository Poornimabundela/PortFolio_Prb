import { Router } from "express";
import Video from "../models/Video.js";
import Project from "../models/Project.js";
import Hobby from "../models/Hobby.js";
import Profile from "../models/Profile.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { idValidation } from "../middleware/validators.js";
import { deleteStoredImage, findStoredImage } from "../services/images.js";
import { deleteCloudinaryVideo } from "../services/cloudinary.js";

const router = Router();
const cloudinaryIdPattern = /^portfolio\/[A-Za-z0-9_-]+$/;

function getYoutubeVideoId(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return "";
  }
  if (!["http:", "https:"].includes(url.protocol)) return "";
  const host = url.hostname.toLowerCase();
  let videoId = "";
  if (host === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0] || "";
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
    if (url.pathname === "/watch") {
      videoId = url.searchParams.get("v") || "";
    } else {
      const [, kind, candidate] = url.pathname.match(/^\/(shorts|embed|live)\/([^/]+)\/?$/) || [];
      if (kind) videoId = candidate;
    }
  }
  return /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : "";
}

function youtubeEmbedUrl(videoId) {
  return `https://www.youtube.com/embed/${videoId}`;
}

function optionalHttpUrl(value, label) {
  if (!value) return "";
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new HttpError(400, `${label} must be a valid http(s) URL`);
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new HttpError(400, `${label} must use http or https`);
  }
  return url.toString();
}

async function videoValues(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!title || title.length > 120) throw new HttpError(400, "Video title is required (120 characters max)");
  if (!description || description.length > 2000) throw new HttpError(400, "Video description is required (2000 characters max)");
  if (!["youtube", "upload"].includes(body.source)) throw new HttpError(400, "Choose a YouTube link or uploaded video");
  if (body.published !== undefined && typeof body.published !== "boolean") {
    throw new HttpError(400, "Published must be true or false");
  }

  const projectUrl = optionalHttpUrl(body.projectUrl, "Project link");
  const thumbnailId = body.thumbnailId || null;
  if (thumbnailId && !await findStoredImage(thumbnailId)) {
    throw new HttpError(400, "The selected thumbnail does not exist");
  }

  const videoUrl = typeof body.videoUrl === "string" ? body.videoUrl.trim() : "";
  const cloudinaryPublicId = typeof body.cloudinaryPublicId === "string" ? body.cloudinaryPublicId.trim() : "";
  if (body.source === "youtube") {
    const videoId = getYoutubeVideoId(videoUrl);
    if (!videoId) throw new HttpError(400, "Enter a valid YouTube video link");
    if (cloudinaryPublicId) throw new HttpError(400, "YouTube videos cannot include an uploaded video asset");
    return { title, description, projectUrl, thumbnailId, source: body.source, videoUrl: youtubeEmbedUrl(videoId), cloudinaryPublicId: "", published: body.published === true };
  }

  let uploadedUrl;
  try {
    uploadedUrl = new URL(videoUrl);
  } catch {
    throw new HttpError(400, "Upload an MP4 or WebM video");
  }
  if (uploadedUrl.protocol !== "https:" || uploadedUrl.hostname !== "res.cloudinary.com" || !cloudinaryIdPattern.test(cloudinaryPublicId)) {
    throw new HttpError(400, "The uploaded video must be stored in Cloudinary");
  }
  return { title, description, projectUrl, thumbnailId, source: body.source, videoUrl, cloudinaryPublicId, published: body.published === true };
}

async function removeThumbnailIfUnused(thumbnailId) {
  if (!thumbnailId) return;
  const [project, hobby, profile, video] = await Promise.all([
    Project.exists({ imageId: thumbnailId }),
    Hobby.exists({ imageId: thumbnailId }),
    Profile.exists({ $or: [{ profileImageId: thumbnailId }, { aboutImageId: thumbnailId }] }),
    Video.exists({ thumbnailId }),
  ]);
  if (!project && !hobby && !profile && !video) await deleteStoredImage(thumbnailId.toString());
}

router.get("/", asyncHandler(async (_req, res) => {
  const videos = await Video.find({ published: true })
    .select("-cloudinaryPublicId")
    .sort({ createdAt: -1 })
    .lean();
  res.json(videos);
}));

router.get("/admin", requireAdmin, asyncHandler(async (_req, res) => {
  const videos = await Video.find().sort({ createdAt: -1 }).lean();
  res.json(videos);
}));

router.post("/", requireAdmin, asyncHandler(async (req, res) => {
  const values = await videoValues(req.body);
  const video = await Video.create(values);
  res.status(201).json(video);
}));

router.put("/:id", requireAdmin, idValidation, asyncHandler(async (req, res) => {
  const existing = await Video.findById(req.params.id);
  if (!existing) throw new HttpError(404, "Video not found");
  const values = await videoValues(req.body);
  const oldThumbnailId = existing.thumbnailId?.toString();
  const oldCloudinaryPublicId = existing.cloudinaryPublicId;
  const video = await Video.findByIdAndUpdate(req.params.id, values, { new: true, runValidators: true });
  if (oldThumbnailId && oldThumbnailId !== video.thumbnailId?.toString()) {
    await removeThumbnailIfUnused(oldThumbnailId);
  }
  let cleanupWarning = "";
  if (oldCloudinaryPublicId && oldCloudinaryPublicId !== video.cloudinaryPublicId) {
    try {
      await deleteCloudinaryVideo(oldCloudinaryPublicId);
    } catch (error) {
      cleanupWarning = `The video was updated, but its previous Cloudinary file could not be removed: ${error.message}`;
    }
  }
  res.json({ ...video.toObject(), cleanupWarning });
}));

router.delete("/:id", requireAdmin, idValidation, asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) throw new HttpError(404, "Video not found");
  if (video.cloudinaryPublicId) await deleteCloudinaryVideo(video.cloudinaryPublicId);
  await Video.findByIdAndDelete(req.params.id);
  await removeThumbnailIfUnused(video.thumbnailId?.toString());
  res.status(204).end();
}));

export default router;
