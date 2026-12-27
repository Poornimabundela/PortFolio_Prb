import { Router } from "express";
import Hobby from "../models/Hobby.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { hobbyValidation, idValidation } from "../middleware/validators.js";
import { deleteStoredImage, findStoredImage } from "../services/images.js";

const router = Router();
const editableFields = ["title", "text", "imageId", "imageUrl", "linkUrl", "sourceName", "sourceUrl"];

function hobbyValues(body) {
  const values = Object.fromEntries(editableFields.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));
  if (body.imageId !== undefined) {
    values.imageId = body.imageId || null;
    if (!values.imageId && body.imageUrl === undefined) values.imageUrl = "";
  }
  return values;
}

async function ensureImageExists(imageId) {
  if (imageId && !await findStoredImage(imageId.toString())) {
    throw new HttpError(400, "The selected hobby image does not exist");
  }
}

router.get("/", asyncHandler(async (_req, res) => {
  const hobbies = await Hobby.find().sort({ createdAt: -1 }).lean();
  res.json(hobbies);
}));

router.post("/", requireAdmin, hobbyValidation, asyncHandler(async (req, res) => {
  const values = hobbyValues(req.body);
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] hobby save started", { hasImageId: Boolean(values.imageId) });
  }
  await ensureImageExists(values.imageId);
  if (values.imageId) values.imageUrl = "";
  const hobby = await Hobby.create(values);
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] hobby database save finished", {
      hobbyId: hobby.id,
      imageId: hobby.imageId?.toString() || "",
    });
  }
  res.status(201).json(hobby);
}));

router.put("/:id", requireAdmin, idValidation, hobbyValidation, asyncHandler(async (req, res) => {
  const existing = await Hobby.findById(req.params.id);
  if (!existing) throw new HttpError(404, "Hobby not found");
  const oldImageId = existing.imageId?.toString();
  const update = hobbyValues(req.body);
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] hobby update started", {
      hobbyId: existing.id,
      hasImageId: Boolean(update.imageId),
    });
  }
  await ensureImageExists(update.imageId);
  if (update.imageId) update.imageUrl = "";
  const hobby = await Hobby.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  const newImageId = hobby.imageId?.toString();
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] hobby database update finished", {
      hobbyId: hobby.id,
      imageId: newImageId || "",
    });
  }
  if (oldImageId && oldImageId !== newImageId) await deleteStoredImage(oldImageId);
  res.json(hobby);
}));

router.delete("/:id", requireAdmin, idValidation, asyncHandler(async (req, res) => {
  const hobby = await Hobby.findById(req.params.id);
  if (!hobby) throw new HttpError(404, "Hobby not found");
  await Hobby.findByIdAndDelete(req.params.id);
  if (hobby.imageId) await deleteStoredImage(hobby.imageId.toString());
  res.status(204).end();
}));

export default router;
