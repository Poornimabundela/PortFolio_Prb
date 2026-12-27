import { Router } from "express";
import Achievement from "../models/Achievement.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { achievementValidation, idValidation } from "../middleware/validators.js";

const router = Router();
const editableFields = ["title", "description", "date", "certificateUrl"];

router.get("/", asyncHandler(async (_req, res) => {
  const achievements = await Achievement.find().sort({ date: -1, createdAt: -1 }).lean();
  res.json(achievements);
}));

router.post("/", requireAdmin, achievementValidation, asyncHandler(async (req, res) => {
  const achievement = await Achievement.create(Object.fromEntries(editableFields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]])));
  res.status(201).json(achievement);
}));

router.put("/:id", requireAdmin, idValidation, achievementValidation, asyncHandler(async (req, res) => {
  const update = Object.fromEntries(editableFields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]]));
  const achievement = await Achievement.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!achievement) throw new HttpError(404, "Achievement not found");
  res.json(achievement);
}));

router.delete("/:id", requireAdmin, idValidation, asyncHandler(async (req, res) => {
  const achievement = await Achievement.findByIdAndDelete(req.params.id);
  if (!achievement) throw new HttpError(404, "Achievement not found");
  res.status(204).end();
}));

export default router;
