const path = require("path");
const appRoot = process.cwd();

require("dotenv").config({
  path: path.join(appRoot, ".env"),
});
const env = process.env;

const express = require("express");
const connectDB = require("./config/db.js");
const security = require("./config/security.js");
const appRoutes = require("./router.js");

const { readFile, staticFile } = require("./utils/readFile.js");
const { handleError } = require("./utils/error.js");
const chroma = require('./config/chromaClient.js')

const app = express();

// Middleware
security(app);

// Routes
app.use("/api/v1", appRoutes);
const uploadFolderName = env?.UPLOAD_FOLDER_NAME || "uploads";
app.use(`/files/${uploadFolderName}/`, staticFile);
app.get(`/files/:entity/:format/:img`, readFile);

// 👉 Serve React/Vue/any frontend static files
const root = path.join(appRoot, "./public/build");
app.use(express.static(root));

// Frontend fallback route (SPA support)
app.get("/*", (req, res) => {
  res.sendFile("index.html", { root });
});

const PORT = env?.PORT || 3000;
// const { runCronJobs } = require("./cron/cronJob.js");

connectDB().then(() => {
  // error handler
  app.use((err, req, res, next) => {
    handleError(err, req, res);
  });

  app.listen(PORT, () =>
    console.log(
      `⚡ Server running in ${process.env?.NODE_ENV} mode on port ${PORT}`
    )
  );

  // runCronJobs();
});
