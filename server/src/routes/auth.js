import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
import Admin from "../models/Admin.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import { requireAdmin, requireFrontendOrigin } from "../middleware/auth.js";
import { loginValidation } from "../middleware/validators.js";
import { isProduction } from "../config/env.js";

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many login attempts. Try again in 15 minutes." },
});
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 8 * 60 * 60 * 1000,
  path: "/",
};

router.post(
  "/login",
  requireFrontendOrigin,
  loginLimiter,
  loginValidation,
  asyncHandler(async (req, res) => {
    const admin = await Admin.findOne({ username: req.body.username.trim() }).select("+passwordHash");
    if (!admin || !(await bcrypt.compare(req.body.password, admin.passwordHash))) {
      throw new HttpError(401, "Incorrect username or password");
    }
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: admin.id, expiresIn: "8h" });
    res.cookie("admin_token", token, cookieOptions).json({ username: admin.username });
  }),
);

router.get("/me", requireAdmin, (req, res) => res.json({ username: req.admin.username }));

router.post("/logout", requireFrontendOrigin, (_req, res) => {
  res.clearCookie("admin_token", { ...cookieOptions, maxAge: undefined });
  res.status(204).end();
});

export default router;
