import { Router } from "express";
import Project from "../models/Project.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { idValidation, projectValidation } from "../middleware/validators.js";
import { deleteStoredImage, findStoredImage } from "../services/images.js";

const router = Router();
const editableFields = ["title", "description", "techStack", "imageId", "imageUrl", "demoVideoUrl", "githubUrl", "liveUrl", "featured"];

function projectValues(body) {
  const values = Object.fromEntries(editableFields.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));
  if (body.imageId !== undefined) {
    values.imageId = body.imageId || null;
    if (!values.imageId && body.imageUrl === undefined) values.imageUrl = "";
  }
  return values;
}

async function ensureImageExists(imageId) {
  if (imageId && !await findStoredImage(imageId.toString())) {
    throw new HttpError(400, "The selected project image does not exist");
  }
}

router.get("/", asyncHandler(async (_req, res) => {
  const projects = await Project.find().sort({ featured: -1, createdAt: -1 }).lean();
  res.json(projects);
}));

router.post("/", requireAdmin, projectValidation, asyncHandler(async (req, res) => {
  const values = projectValues(req.body);
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] project save started", { hasImageId: Boolean(values.imageId) });
  }
  await ensureImageExists(values.imageId);
  if (values.imageId) values.imageUrl = "";
  const project = await Project.create(values);
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] project database save finished", {
      projectId: project.id,
      imageId: project.imageId?.toString() || "",
    });
  }
  res.status(201).json(project);
}));

router.put("/:id", requireAdmin, idValidation, projectValidation, asyncHandler(async (req, res) => {
  const existing = await Project.findById(req.params.id);
  if (!existing) throw new HttpError(404, "Project not found");
  const oldImageId = existing.imageId?.toString();
  const update = projectValues(req.body);
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] project update started", {
      projectId: existing.id,
      hasImageId: Boolean(update.imageId),
    });
  }
  await ensureImageExists(update.imageId);
  if (update.imageId) update.imageUrl = "";
  const project = await Project.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  const newImageId = project.imageId?.toString();
  if (process.env.NODE_ENV !== "production") {
    console.info("[image-flow] project database update finished", {
      projectId: project.id,
      imageId: newImageId || "",
    });
  }
  if (oldImageId && oldImageId !== newImageId) await deleteStoredImage(oldImageId);
  res.json(project);
}));

router.delete("/:id", requireAdmin, idValidation, asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new HttpError(404, "Project not found");
  await Project.findByIdAndDelete(req.params.id);
  if (project.imageId) await deleteStoredImage(project.imageId.toString());
  res.status(204).end();
}));

export default router;
