import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import Message from "../models/Message.js";
import { requireAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errors.js";
import { messageValidation } from "../middleware/validators.js";

const router = Router();
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many messages. Please try again later." },
});

router.post("/", contactLimiter, messageValidation, asyncHandler(async (req, res) => {
  const message = await Message.create({
    name: req.body.name,
    email: req.body.email,
    message: req.body.message,
  });
  res.status(201).json({ message: "Thanks for reaching out. Your message has been sent." });
}));

router.get("/", requireAdmin, asyncHandler(async (_req, res) => {
  const messages = await Message.find().sort({ createdAt: -1 }).lean();
  res.json(messages);
}));

export default router;
