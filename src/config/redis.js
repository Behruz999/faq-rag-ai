const env = process.env;
const redis = require("redis");

const redisClient = redis.createClient(env?.REDIS_PORT || 6379);
// const redisClient = redis.createClient({
//   url: process.env?.REDIS_URL || "redis://localhost:6379",
// });

redisClient.on("connect", () => console.log("Redis client is connecting..."));
redisClient.on("ready", () =>
  console.log("✅ Redis client connected and ready")
);
redisClient.on("reconnecting", () =>
  console.log("Redis client reconnecting...")
);
redisClient.on("end", () => console.log("Redis client connection closed."));
redisClient.on("error", (err) => console.error("Redis Client Error", err));

(async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
})();

module.exports = redisClient;
