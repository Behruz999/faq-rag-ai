const multer = require("multer");
const fs = require("fs");
const path = require("path");

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB

const fileCategories = {
  image: [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/gif",
    "image/bmp",
    "image/heic",
    "image/webp",
  ],
  video: [
    "video/mp4",
    "video/mpeg",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-flv",
    "video/x-matroska",
  ],
  audio: [
    "audio/mpeg",
    "audio/ogg",
    "audio/midi",
    "audio/x-wav",
    "audio/3gpp",
    "audio/webm",
  ],
  document: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain",
    "application/rtf",
    "application/zip",
    "application/x-rar-compressed",
    "application/x-tar",
    "application/x-7z-compressed",
  ],
};

// Map for fast MIME type lookup
const fileCategoriesMap = new Map([
  ...fileCategories.image.map((type) => [type, "images"]),
  ...fileCategories.video.map((type) => [type, "videos"]),
  ...fileCategories.audio.map((type) => [type, "audio"]),
  ...fileCategories.document.map((type) => [type, "documents"]),
]);

// Function to get category based on MIME type
const getCategory = (mimetype) => fileCategoriesMap.get(mimetype) || "others";

// Async directory creation function
const createDirectoryIfNotExists = async (dir) => {
  try {
    await fs.promises.mkdir(dir, { recursive: true });
  } catch (err) {
    console.error("Error creating directory:", err);
  }
};

const storage = multer.diskStorage({
  destination: async (req, file, callback) => {
    // Extract urlName here and store in req object for later access
    // const urlParts = req.originalUrl.split("/"); // [ '', 'api', 'v1', 'projector', 'projects?trtrt=32' ]
    // const afterApiWord = urlParts[2].split("?")[0] || "files";

    // afterApiWord === "v1" && (req.exApiVersion = afterApiWord);
    // req.urlName = req?.exApiVersion
    //   ? req.originalUrl.split("/")[4].split("?")[0]
    //   : afterApiWord;
    req.urlName = req.originalUrl.split("/")[4].split("?")[0];
    const category = getCategory(file.mimetype);
    // let urlName;

    // switch (afterApiWord) {
    //   case "v1":
    //     urlName = `${afterApiWord}/${req.urlName}`;
    //     break;
    //   default:
    //     urlName = req?.urlName;
    //     break;
    // }
    const basePath = path.join(
      process.env?.FILEPATH,
      process.env?.UPLOAD_FOLDER_NAME || "uploads",
      req.urlName,
      category
    );
    // const basePath = path.join(
    //   process.env?.FILEPATH,
    //   process.env?.UPLOAD_FOLDER_NAME || "uploads",
    //   urlName,
    //   category
    // );

    await createDirectoryIfNotExists(basePath);
    callback(null, basePath);
  },

  filename: (req, file, callback) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `file-${uniqueSuffix}${extension}`);
  },
});

const fileFilter = (req, file, callback) => {
  const supportedFilesSet = new Set([
    ...fileCategories.image,
    ...fileCategories.video,
    ...fileCategories.audio,
    ...fileCategories.document,
  ]);

  if (supportedFilesSet.has(file.mimetype)) {
    return callback(null, true);
  }
  console.error(`Unsupported file format: ${file.mimetype}`);
  return callback(new Error("Unsupported file format"), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
}).fields([
  { name: "files", maxCount: 10 },
  { name: "file", maxCount: 1 },
  { name: "doc", maxCount: 1 },
  { name: "docs", maxCount: 10 },
  { name: "presentationFile", maxCount: 1 },
  { name: "questionFile", maxCount: 1 },
  { name: "answerFile", maxCount: 1 },
  { name: "founderPhoto", maxCount: 1 },
]);

// Function to generate the file URL path with details
const getFileObject = (file, req) => {
  const category = getCategory(file.mimetype);
  const urlName = req?.urlName;
  let filePath = "";
  const fileName = file.originalname;

  // if (req?.exApiVersion) filePath += `${req?.exApiVersion}/`;
  filePath += `${urlName || "files"}/${category}/${file.filename}`;
  const obj = { name: fileName, path: filePath };
  return obj;
};

// Function to generate the file URL path
const getFilePath = (file, req) => {
  const category = getCategory(file.mimetype);
  const urlName = req?.urlName;
  let filePath = "";

  // if (req?.exApiVersion) filePath += `${req?.exApiVersion}/`;
  filePath += `${urlName || "files"}/${category}/${file.filename}`;
  return filePath;
};

// Dynamic file fields handler
const handleFileFields = (req) => {
  const allowedValues = ["", "null", null];
  ["files", "photo", "presentationFile", "questionFile", "answerFile"].forEach(
    (key) => {
      if (key in req.body && !allowedValues.includes(req.body[key])) {
        delete req.body[key];
      }
    }
  );
  // const urlName = req.originalUrl.split("/"); // [ '', 'api', 'v1', 'projector', 'projects?trtrt=32' ]
  // // Handle multiple files for specific categories
  // if (req.files?.docs) {
  //   const docs = ["projects", "actions"];

  //   if (docs.includes(req?.urlName)) {
  //     req.body.files = req.files.docs.map((file) => getFileObject(file, req));
  //   }
  // }
  if (req.files?.file) {
    const photo = [
      "abouts",
      "sliders",
      "resource-types",
      "photo-medias",
      "methods",
      "lesson-types",
    ];

    if (photo.includes(req?.urlName)) {
      req.body.photo = getFilePath(req.files.file[0], req);
    }
  }
  // Handle multiple files for specific categories
  if (req.files?.files) {
    const photos = ["subjects", "news"];
    if (photos.includes(req?.urlName)) {
      req.body.photos = req.files.files.map((file) => getFilePath(file, req));
    }
  }
  // Handle specific document file types (e.g., PDF, DOCX)
  if (req.files?.doc) {
    const file = ["resources"];
    if (file.includes(req?.urlName)) {
      req.body.file = getFilePath(req.files.doc[0], req);
    }
  }
  if (req.files?.founderPhoto) {
    const founderPhoto = ["abouts"];

    if (founderPhoto.includes(req?.urlName)) {
      req.body.founderPhoto = getFilePath(req.files.founderPhoto[0], req);
    }
  }
  if (req.files?.presentationFile) {
    const presentationFile = ["lessons"];

    if (presentationFile.includes(req?.urlName)) {
      req.body.presentationFile = getFileObject(
        req.files.presentationFile[0],
        req
      );
    }
  }
  if (req.files?.questionFile) {
    const questionFile = ["lessons"];

    if (questionFile.includes(req?.urlName)) {
      req.body.questionFile = getFileObject(req.files.questionFile[0], req);
    }
  }
  if (req.files?.answerFile) {
    const answerFile = ["lessons"];

    if (answerFile.includes(req?.urlName)) {
      req.body.answerFile = getFileObject(req.files.answerFile[0], req);
    }
  }
};

exports.uploadFiles = (req, res, next) => {
  upload(req, res, (err) => {
    // 2. If no files, just continue
    if (!req.files || Object.keys(req?.files).length === 0) {
      return next();
    }
    if (err) {
      return res.status(400).json({ message: err?.message || err });
    }
    // Handle file fields dynamically
    try {
      handleFileFields(req);
    } catch (error) {
      return next(error);
    }
    next();
  });
};
// exports.uploadFiles = (req, res, next) => {
//   upload(req, res, (err) => {
//     if (err) {
//       return res.status(400).json({ message: err?.message || err });
//     }

//     // Handle file fields dynamically
//     if (req.files) {
//       handleFileFields(req);
//     }
//     next();
//   });
// };
