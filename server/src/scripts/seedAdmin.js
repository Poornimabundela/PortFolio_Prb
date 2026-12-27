import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";

const username = process.env.ADMIN_USERNAME?.trim();
const password = process.env.ADMIN_PASSWORD;

if (!process.env.MONGODB_URI || !username || !password) {
  console.error("Set MONGODB_URI, ADMIN_USERNAME, and ADMIN_PASSWORD before seeding.");
  process.exitCode = 1;
} else if (password.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters long.");
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const existing = await Admin.findOne();
    if (existing) {
      console.error("An admin account already exists; the seed command will not replace it.");
      process.exitCode = 1;
    } else {
      const passwordHash = await bcrypt.hash(password, 12);
      await Admin.create({ username, passwordHash });
      console.info(`Admin "${username}" created.`);
    }
  } catch (error) {
    console.error("Could not seed the admin account:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
