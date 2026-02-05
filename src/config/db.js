const mongoose = require("mongoose");
const debug = require("debug")("node-server:index");
const util = require("util");
const { ErrorHandler } = require("../utils/error");

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGO_HOST);

    mongoose.connection.on("error", () => {
      throw new ErrorHandler(
        400,
        `Unable to connect to database: ${process.env.MONGO_HOST}`,
      );
    });

    if (process.env.MONGOOSE_DEBUG) {
      mongoose.set("debug", (collectionName, method, query, doc) => {
        debug(
          `${collectionName}.${method}`,
          util.inspect(query, false, 20),
          doc,
        );
      });
    }

    const db = connection.connection;
    console.log(
      `💿 MongoDB connected to DB: ${db.name} at ${db.host}:${db.port}`,
    );
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
