import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { requireFrontendOrigin } from "./middleware/auth.js";
import { errorHandler, HttpError } from "./middleware/errors.js";
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/projects.js";
import achievementRoutes from "./routes/achievements.js";
import messageRoutes from "./routes/messages.js";
import uploadRoutes from "./routes/uploads.js";
import hobbyRoutes from "./routes/hobbies.js";
import profileRoutes from "./routes/profile.js";
import imageRoutes from "./routes/images.js";
import videoRoutes from "./routes/videos.js";

const app = express();
const frontendOrigin = process.env.FRONTEND_URL;

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      frameSrc: ["'self'", "https://www.youtube.com", "https://www.youtube-nocookie.com"],
    },
  },
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === frontendOrigin) return callback(null, true);
    callback(new HttpError(403, "Origin is not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
}));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/projects", requireFrontendOrigin, projectRoutes);
app.use("/api/hobbies", requireFrontendOrigin, hobbyRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/achievements", requireFrontendOrigin, achievementRoutes);
app.use("/api/messages", requireFrontendOrigin, messageRoutes);
app.use("/api/uploads", requireFrontendOrigin, uploadRoutes);
app.use("/api/videos", requireFrontendOrigin, videoRoutes);
app.use("/api/images", imageRoutes);
app.use((_req, _res, next) => next(new HttpError(404, "Route not found")));
app.use(errorHandler);

export default app;
