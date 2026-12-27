import "dotenv/config";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const required = ["MONGODB_URI", "FRONTEND_URL", "JWT_SECRET"];
export const envFilePath = fileURLToPath(new URL("../../.env", import.meta.url));

dotenv.config({ path: envFilePath, override: process.env.NODE_ENV !== "production" });

export function validateEnvironment() {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")} (checked .env at ${envFilePath})`);
  }
  if (process.env.JWT_SECRET.length < 32) {
    throw new Error(`JWT_SECRET must be at least 32 characters long (checked .env at ${envFilePath})`);
  }
  try {
    new URL(process.env.FRONTEND_URL);
  } catch {
    throw new Error(`FRONTEND_URL must be a valid URL (checked .env at ${envFilePath})`);
  }
}

export const isProduction = process.env.NODE_ENV === "production";
