import { Router } from "express";
import Profile from "../models/Profile.js";
import { requireAdmin, requireFrontendOrigin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { profileValidation } from "../middleware/validators.js";
import { deleteStoredImage, findStoredImage } from "../services/images.js";
import { resumeUpload, themeSongUpload } from "../middleware/upload.js";
import { validateResumeFile, safeOriginalFilename } from "../services/fileValidation.js";
import {
  deleteStoredResume,
  findStoredResume,
  openStoredResumeStream,
  storeResume,
} from "../services/resumeFiles.js";
import {
  deleteStoredThemeSong,
  findStoredThemeSong,
  openStoredThemeSongStream,
  storeThemeSong,
} from "../services/themeSongs.js";

const router = Router();

function profileResponse(profile) {
  return {
    profileImageId: profile?.profileImageId?.toString() || "",
    profileImageUrl: profile?.profileImageUrl || "",
    aboutImageId: profile?.aboutImageId?.toString() || "",
    aboutImageUrl: profile?.aboutImageUrl || "",
    resumeFileId: profile?.resumeFileId?.toString() || "",
    resumeFileName: profile?.resumeFileName || "",
    resumeUploadedAt: profile?.resumeUploadedAt || null,
    themeSongFileId: profile?.themeSongFileId?.toString() || "",
    themeSongFileName: profile?.themeSongFileName || "",
    themeSongUploadedAt: profile?.themeSongUploadedAt || null,
  };
}

router.get("/", asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ key: "portfolio" }).lean();
  res.json(profileResponse(profile));
}));

router.get("/resume/file", asyncHandler(async (req, res, next) => {
  const profile = await Profile.findOne({ key: "portfolio" }).lean();
  const fileId = profile?.resumeFileId?.toString();
  if (!fileId) throw new HttpError(404, "No resume has been uploaded");
  const file = await findStoredResume(fileId);
  if (!file || file.metadata?.contentType !== "application/pdf") {
    throw new HttpError(404, "Resume file not found");
  }

  const fileName = safeOriginalFilename(profile.resumeFileName || file.metadata.originalName, "resume.pdf");
  const asciiFileName = fileName.replace(/[^\x20-\x7e]|["\\;]/g, "_");
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, private",
    "Pragma": "no-cache",
    "Expires": "0",
    "Content-Type": "application/pdf",
    "Content-Disposition": `${req.query.inline === "1" ? "inline" : "attachment"}; filename="${asciiFileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
    "X-Content-Type-Options": "nosniff",
  });

  const stream = openStoredResumeStream(fileId);
  stream.once("error", (error) => {
    if (error.codeName === "FileNotFound") return next(new HttpError(404, "Resume file not found"));
    if (res.headersSent) return res.destroy(error);
    next(error);
  });
  stream.pipe(res);
}));

router.get("/theme-song", asyncHandler(async (req, res, next) => {
  const profile = await Profile.findOne({ key: "portfolio" }).lean();
  const fileId = profile?.themeSongFileId?.toString();
  if (!fileId) throw new HttpError(404, "No theme song has been uploaded");
  const file = await findStoredThemeSong(fileId);
  if (!file || file.metadata?.contentType !== "audio/mpeg") {
    throw new HttpError(404, "Theme song file not found");
  }
  const fileName = safeOriginalFilename(profile.themeSongFileName || file.metadata.originalName, "theme-song.mp3");
  const asciiFileName = fileName.replace(/[^\x20-\x7e]|["\\;]/g, "_");
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, private",
    "Pragma": "no-cache",
    "Expires": "0",
    "Content-Type": "audio/mpeg",
    "Content-Disposition": `inline; filename="${asciiFileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
    "X-Content-Type-Options": "nosniff",
  });
  const stream = openStoredThemeSongStream(fileId);
  stream.once("error", (error) => {
    if (error.codeName === "FileNotFound") return next(new HttpError(404, "Theme song file not found"));
    if (res.headersSent) return res.destroy(error);
    next(error);
  });
  stream.pipe(res);
}));

router.post("/resume", requireFrontendOrigin, requireAdmin, resumeUpload.single("resume"), asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "Choose a PDF resume to upload");
  await validateResumeFile(req.file.buffer, req.file.originalname);
  const uploaded = await storeResume(req.file.buffer, req.file.originalname);
  const existing = await Profile.findOne({ key: "portfolio" });
  const oldFileId = existing?.resumeFileId?.toString();
  let profile;
  try {
    profile = await Profile.findOneAndUpdate(
      { key: "portfolio" },
      { $set: {
        resumeFileId: uploaded.fileId,
        resumeFileName: uploaded.fileName,
        resumeUploadedAt: uploaded.uploadedAt,
      } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
  } catch (error) {
    await deleteStoredResume(uploaded.fileId);
    throw error;
  }
  let cleanupWarning = "";
  if (oldFileId && oldFileId !== uploaded.fileId) {
    try {
      await deleteStoredResume(oldFileId);
    } catch (error) {
      cleanupWarning = `The resume was replaced, but the previous file could not be removed: ${error.message}`;
    }
  }
  res.status(201).json({ ...profileResponse(profile), cleanupWarning });
}));

router.delete("/resume", requireFrontendOrigin, requireAdmin, asyncHandler(async (_req, res) => {
  const existing = await Profile.findOne({ key: "portfolio" });
  const oldFileId = existing?.resumeFileId?.toString();
  const profile = await Profile.findOneAndUpdate(
    { key: "portfolio" },
    { $set: { resumeFileId: null, resumeFileName: "", resumeUploadedAt: null } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  let cleanupWarning = "";
  if (oldFileId) {
    try {
      await deleteStoredResume(oldFileId);
    } catch (error) {
      cleanupWarning = `The resume was removed, but its stored file could not be deleted: ${error.message}`;
    }
  }
  res.json({ ...profileResponse(profile), cleanupWarning });
}));

router.post("/theme-song", requireFrontendOrigin, requireAdmin, themeSongUpload.single("song"), asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "Choose an MP3 theme song to upload");
  const uploaded = await storeThemeSong(req.file.buffer, req.file.originalname);
  const existing = await Profile.findOne({ key: "portfolio" });
  const oldFileId = existing?.themeSongFileId?.toString();
  let profile;
  try {
    profile = await Profile.findOneAndUpdate(
      { key: "portfolio" },
      { $set: {
        themeSongFileId: uploaded.fileId,
        themeSongFileName: uploaded.fileName,
        themeSongUploadedAt: uploaded.uploadedAt,
      } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
  } catch (error) {
    await deleteStoredThemeSong(uploaded.fileId);
    throw error;
  }
  if (oldFileId && oldFileId !== uploaded.fileId) await deleteStoredThemeSong(oldFileId);
  res.status(201).json(profileResponse(profile));
}));

router.delete("/theme-song", requireFrontendOrigin, requireAdmin, asyncHandler(async (_req, res) => {
  const existing = await Profile.findOne({ key: "portfolio" });
  const oldFileId = existing?.themeSongFileId?.toString();
  const profile = await Profile.findOneAndUpdate(
    { key: "portfolio" },
    { $set: { themeSongFileId: null, themeSongFileName: "", themeSongUploadedAt: null } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  if (oldFileId) await deleteStoredThemeSong(oldFileId);
  res.json(profileResponse(profile));
}));

router.put("/", requireFrontendOrigin, requireAdmin, profileValidation, asyncHandler(async (req, res) => {
  const existing = await Profile.findOne({ key: "portfolio" });
  const profileImageId = req.body.profileImageId || null;
  const aboutImageId = req.body.aboutImageId === undefined
    ? existing?.aboutImageId?.toString() || null
    : req.body.aboutImageId || null;
  for (const [label, imageId] of [["profile", profileImageId], ["About", aboutImageId]]) {
    if (imageId && !await findStoredImage(imageId)) {
      throw new HttpError(400, `The selected ${label} image does not exist`);
    }
  }
  const oldImageId = existing?.profileImageId?.toString();
  const oldAboutImageId = existing?.aboutImageId?.toString();
  const profile = await Profile.findOneAndUpdate(
    { key: "portfolio" },
    { $set: {
      profileImageId,
      profileImageUrl: profileImageId ? "" : req.body.profileImageUrl || "",
      aboutImageId,
      aboutImageUrl: aboutImageId ? "" : req.body.aboutImageUrl ?? existing?.aboutImageUrl ?? "",
    } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  const newImageId = profile.profileImageId?.toString();
  const newAboutImageId = profile.aboutImageId?.toString();
  if (oldImageId && oldImageId !== newImageId && oldImageId !== newAboutImageId) {
    await deleteStoredImage(oldImageId);
  }
  if (oldAboutImageId && oldAboutImageId !== newAboutImageId && oldAboutImageId !== newImageId && oldAboutImageId !== oldImageId) {
    await deleteStoredImage(oldAboutImageId);
  }
  res.json(profileResponse(profile));
}));

export default router;
