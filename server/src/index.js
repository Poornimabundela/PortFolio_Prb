import "dotenv/config";
import { validateEnvironment } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import app from "./app.js";

try {
  validateEnvironment();
  await connectDatabase();
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.info(`Portfolio API listening on port ${port}`));
} catch (error) {
  console.error("Could not start the portfolio API:", error.message);
  process.exitCode = 1;
}
