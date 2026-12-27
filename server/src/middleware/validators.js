import { body, param } from "express-validator";
import { validateRequest } from "./errors.js";

const optionalUrl = (field) =>
  body(field).optional({ values: "falsy" }).isURL({ protocols: ["http", "https"], require_protocol: true }).withMessage(`${field} must be a valid http(s) URL`);

export const loginValidation = [
  body("username").trim().isLength({ min: 1, max: 80 }).withMessage("Enter your username"),
  body("password").isLength({ min: 1, max: 200 }).withMessage("Enter your password"),
  validateRequest,
];

export const projectValidation = [
  body("title").trim().isLength({ min: 1, max: 120 }).withMessage("Title is required (120 characters max)"),
  body("description").trim().isLength({ min: 1, max: 2000 }).withMessage("Description is required (2000 characters max)"),
  body("techStack").optional().isArray({ max: 20 }).withMessage("Tech stack must have at most 20 items"),
  body("techStack.*").optional().isString().trim().isLength({ min: 1, max: 40 }).withMessage("Each technology must be 1–40 characters"),
  body("imageId").optional({ values: "falsy" }).isMongoId().withMessage("Image ID must be valid"),
  optionalUrl("imageUrl"),
  optionalUrl("demoVideoUrl"),
  optionalUrl("githubUrl"),
  optionalUrl("liveUrl"),
  body("featured").optional().isBoolean().withMessage("Featured must be true or false"),
  validateRequest,
];

export const hobbyValidation = [
  body("title").trim().isLength({ min: 1, max: 120 }).withMessage("Title is required (120 characters max)"),
  body("text").trim().isLength({ min: 1, max: 2000 }).withMessage("Text is required (2000 characters max)"),
  body("imageId").optional({ values: "falsy" }).isMongoId().withMessage("Image ID must be valid"),
  optionalUrl("imageUrl"),
  optionalUrl("linkUrl"),
  body("sourceName").optional().trim().isLength({ max: 120 }).withMessage("Source name must be 120 characters or fewer"),
  optionalUrl("sourceUrl"),
  validateRequest,
];

export const profileValidation = [
  body("profileImageId").exists().withMessage("Profile image ID is required"),
  body("profileImageId").optional({ values: "falsy" }).isMongoId().withMessage("Profile image ID must be valid"),
  optionalUrl("profileImageUrl"),
  body("aboutImageId").optional({ values: "falsy" }).isMongoId().withMessage("About image ID must be valid"),
  optionalUrl("aboutImageUrl"),
  validateRequest,
];

export const achievementValidation = [
  body("title").trim().isLength({ min: 1, max: 160 }).withMessage("Title is required (160 characters max)"),
  body("description").trim().isLength({ min: 1, max: 2000 }).withMessage("Description is required (2000 characters max)"),
  body("date").isISO8601().withMessage("Enter a valid achievement date"),
  optionalUrl("certificateUrl"),
  validateRequest,
];

export const messageValidation = [
  body("name").trim().isLength({ min: 1, max: 100 }).withMessage("Name is required (100 characters max)"),
  body("email").trim().isEmail().normalizeEmail().withMessage("Enter a valid email address"),
  body("message").trim().isLength({ min: 1, max: 5000 }).withMessage("Message is required (5000 characters max)"),
  validateRequest,
];

export const idValidation = [
  param("id").isMongoId().withMessage("Invalid resource identifier"),
  validateRequest,
];
