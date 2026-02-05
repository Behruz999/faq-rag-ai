// .env faylini yuklash
const path = require("path");
require("dotenv").config({
  // path: path.join(__dirname, "../.env"),
  path: path.resolve(
    process.cwd(),
    `.env.${process.env.NODE_ENV || "development"}`
  ),
});

const env = process.env;

const config = {
  // Asosiy sozlamalar
  nodeEnv: env.NODE_ENV || "development",
  port: env.PORT || 5000,

  // MongoDB
  mongoUri: env.MONGO_HOST || "mongodb://localhost:27017/qualification_TEST",

  // JWT
  jwt: {
    secret: env.JWT_SECRET,
    expires: env.JWT_EXPIRES || "30d",
  },

  // API xavfsizlik
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: env.RATE_LIMIT_MAX || 100,
  },
};

// Validatsiya
if (!config.mongoUri)
  throw new Error("MONGO_URI environment variable required");
if (!config.jwt.secret)
  throw new Error("JWT_SECRET environment variable required");

module.exports = config;
