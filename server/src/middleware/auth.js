import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { asyncHandler, HttpError } from "./errors.js";

export const requireAdmin = asyncHandler(async (req, _res, next) => {
  const token = req.cookies.admin_token;
  if (!token) throw new HttpError(401, "Please sign in to continue");
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Your session has expired. Please sign in again");
  }
  const admin = await Admin.findById(payload.sub);
  if (!admin) throw new HttpError(401, "Admin account not found");
  req.admin = admin;
  next();
});

export function requireFrontendOrigin(req, _res, next) {
  if (req.get("origin") !== process.env.FRONTEND_URL) {
    return next(new HttpError(403, "Request origin is not allowed"));
  }
  next();
}
