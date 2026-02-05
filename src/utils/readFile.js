const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "../.env"),
});
const env = process.env;
const appRoot = process.cwd();

const express = require("express");
const fs = require("fs/promises");
const { createReadStream } = require("fs");

const UPLOAD_FOLDER_NAME = env.UPLOAD_FOLDER_NAME || "uploads";
const BASE_FILEPATH = env.FILEPATH || "./";

const allowedExtensions = (env.ALLOWED_EXTENSIONS || "")
  .split(",")
  .map((ext) => ext.trim().toLowerCase());

const MIME_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".webp": "image/webp",
  ".heic": "image/heif",
  ".mp4": "video/mp4",
  ".mpeg": "video/mpeg",
  ".mov": "video/quicktime",
  ".avi": "video/x-msvideo",
  ".flv": "video/x-flv",
  ".mkv": "video/x-matroska",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".midi": "audio/midi",
  ".wav": "audio/wav",
  ".3gpp": "video/3gpp",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".txt": "text/plain",
  ".rtf": "application/rtf",
  ".zip": "application/zip",
  ".rar": "application/x-rar-compressed",
  ".tar": "application/x-tar",
  ".7z": "application/x-7z-compressed",
};

// 🔒 Static files uchun servis
const imageRes = path.join(__dirname, "../..", UPLOAD_FOLDER_NAME);

const expressStaticOptions = {
  dotfiles: "deny",
  index: false,
  fallthrough: false,
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      res
        .status(403)
        .send({ message: "Forbidden: This file type is not allowed" });
    }
  },
};

const staticFile = express.static(imageRes, expressStaticOptions);

// 📦 Dinamik file o‘qish route
const readFile = async (req, res) => {
  const { entity, format, img } = req.params;
  const folder = env?.UPLOAD_FOLDER_NAME || "uploads";
  const fileRelativePath = path.join(folder, entity, format, img);
  const filePath = path.join(appRoot, BASE_FILEPATH, fileRelativePath);
  const extension = path.extname(filePath).toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    return res
      .status(403)
      .send({ message: "Forbidden: This file type is not allowed" });
  }

  try {
    await fs.access(filePath);
    const contentType = MIME_TYPES[extension] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });

    const stream = createReadStream(filePath);
    stream.pipe(res);
  } catch (err) {
    res.status(404).send({ message: "File not found" });
  }
};

module.exports = {
  staticFile,
  readFile,
};
