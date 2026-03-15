const path = require("path");

const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((item) => item.trim()).filter(Boolean)
  : [];

const defaultDbPath = process.env.VERCEL
  ? "/tmp/fleet.db"
  : path.join(__dirname, "..", "data", "fleet.db");

const externalApiBase = (process.env.EXTERNAL_API_BASE || "").trim().replace(/\/$/, "");

module.exports = {
  port: process.env.PORT || 3000,
  dbPath: process.env.DB_PATH || defaultDbPath,
  staticRoot: path.join(__dirname, "..", ".."),
  corsOrigins,
  externalApiBase,
};
