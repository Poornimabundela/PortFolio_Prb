import { validationResult } from "express-validator";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return next(new HttpError(400, result.array({ onlyFirstError: true })[0].msg));
  }
  next();
}

export function errorHandler(error, req, res, _next) {
  if (process.env.NODE_ENV !== "production" && req.path.startsWith("/api/uploads/image")) {
    console.error("[image-flow] request failed", {
      code: error.code || error.name || "",
      message: error.message || "",
    });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource identifier" });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "That value is already in use" });
  }
  if (error.name === "MulterError") {
    const uploadLimits = {
      image: ["Image", "2 MB"],
      video: ["Video", "100 MB"],
      resume: ["Resume", "5 MB"],
      song: ["Theme song", "5 MB"],
    };
    const [label, limit] = uploadLimits[error.field] || ["File", "the allowed size"];
    const message = error.code === "LIMIT_FILE_SIZE" ? `${label} must be ${limit} or smaller` : `${label} upload failed`;
    return res.status(400).json({ message });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  const message = status >= 500 && process.env.NODE_ENV === "production"
    ? "An unexpected server error occurred"
    : error.message;
  res.status(status).json({ message });
}
