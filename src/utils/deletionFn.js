const fs = require("fs");
const path = require("path");
const {
  isAllItemsString,
  isAllItemsObject,
  isObject,
  isArray,
} = require("./translate");
const { safeParse } = require("./functions");
const appRoot = process.cwd();
const UPLOAD_FOLDER_NAME = process.env?.UPLOAD_FOLDER_NAME;

// Assuming you have a file path stored in a variable
module.exports = {
  // update yoki delete api lar uchun fayl va rasmlarni o'chirish uchun funksiya
  removeFile: async function (document, fields) {
    try {
      const doc = document?._doc || document;

      for (const key of Object.keys(doc)) {
        // 1 ta rasm (fayl)ning url ni aniqlab, o'chirib yuborish
        if (key === "path" || fields.includes(key)) {
          const filePath = doc[key];

          filePath && (await module.exports.deleteFile(filePath));
        }

        // 1 tadan ortiq rasmlarni o'zida saqlovchi array column larning url larini va fayl (rasm)larini o'chirib tashlash
        if (key === "files" || fields.includes(key)) {
          const filesArray = doc[key];

          if (filesArray?.length > 0 && Array.isArray(filesArray)) {
            try {
              await Promise.all(
                filesArray.map((url) => module.exports.deleteFile(url))
              );
            } catch (err) {
              if (err.code !== "ENOENT") {
                throw new Error(`Error deleting files: ${err?.message || err}`);
              }
              console.log(err?.message || err, "- error on unlinking file");
            }
          }
        }
      }
      return true; // rasm (yoki fayl) muvaffaqiyatli o'chirilsa, true qaytarish
    } catch (err) {
      console.log(err, '- error on removing "File"');
      return false;
    }
  },

  /**
   * Delete a single file - this method should be implemented elsewhere
   * @param {string} filePath - Path to the file
   * @returns {Boolean}
   */
  deleteFile: async function (filePath) {
    // const filePathParts = new URL(filePath).pathname.split("/");
    const filePathOrg = path.join(
      appRoot,
      process.env?.FILEPATH,
      UPLOAD_FOLDER_NAME,
      filePath
      // ...filePathParts.slice(-3)
    ); // rasm (yoki faylni) to'liq qayerda joylashganligini yo'nalishini aniqlash
    try {
      await fs.promises.unlink(filePathOrg); // o'chirish
      return true;
    } catch (error) {
      error.code === "ENOENT"
        ? console.log("File does not exist: " + error, filePath)
        : console.error("Error deleting file:", error);
      return false; // this was not defined before (added for test)
    }
  },

  /**
   * Rollback file uploads when error occurs during API process
   * @param {Object|Array} requestBody - The request body containing file paths
   * @returns {Promise<boolean>} - Success status of rollback operation
   */
  rollbackFileUploads: async function (requestBody) {
    const singularFields = ["photo", "file", "path", "founderPhoto"];
    const pluralFields = ["photos"];
    try {
      await processDeletionOfFiles(requestBody, singularFields, pluralFields);
      return true;
    } catch (err) {
      console.error("Error during rollback file upload(s):", err);
      return false;
    }
  },

  processRecordUpdates: async function (
    request,
    databaseRecord, // baza dagi dokument
    imageFileFields, // o'zida rasm/fayl url larni saqlovchi field nomlari
    basketField // o'zida o'chirilishi kerak bo'lgan rasm/fayl url larni saqlovchi array field nomi
  ) {
    let dbDataValues = { ...(databaseRecord?._doc || databaseRecord) };
    let newUpdates = {}; // foydalanuvchi o'zgartimoqchi bo'lgan oxirgi o'zgarishlarni saqlaydi
    const isDeletingUrlPresent =
      request.body?.[basketField] && request.body?.[basketField]?.length > 0; // birorta o'chirmoqchi bo'lgan rasm ni url sini basket array da jo'natishi kerak

    // step 1: o'chirilishi kerak bo'lgan rasm/fayl larni o'chirib yuboriladi
    if (isDeletingUrlPresent) {
      let parsedJsonField;

      // o'chirilishi kerak bo'lgan har bir rasm bo'yicha yurib chiqiladi
      for (const field of imageFileFields) {
        // ko'rsatilgan o'zida rasm/fayl larni saqlovchi field lar bo'yicha yuriladi
        parsedJsonField = dbDataValues[field];
        // parsedJsonField = safeParse(dbDataValues[field]);
        for (const filePath of request.body?.[basketField]) {
          // har bir o'chirilishi kerak bo'lgan url bo'yicha yuriladi
          if (
            Array.isArray(parsedJsonField) &&
            typeof parsedJsonField === "object"
          ) {
            const isAllItemsString = parsedJsonField?.every(
              (item) => typeof item === "string"
            ); // array ni har bir elementi string (image_url) ligini tekshiriladi

            if (isAllItemsString) {
              await module.exports.deleteFile(filePath); // rasm/fayl o'chiriladi
              const index = parsedJsonField.findIndex((url) => url == filePath); // url array da joylashgan indeksi topiladi

              if (index !== -1) {
                parsedJsonField.splice(index, 1);
                dbDataValues[field] = parsedJsonField; // baza dagi rasm/fayl ham o'chiriladi
                newUpdates[field] = parsedJsonField;
              }
            }
          } else if (typeof parsedJsonField === "string") {
            // yagona rasm url bor field bo'lsa, shunchaki rasm/fayl ni sistemadan o'chirib yuboriladi
            await module.exports.deleteFile(filePath);
          }
        }
      }
      delete request.body[basketField];
    }

    // step 2: yangi yuklangan rasm/fayl larni baza ga saqlash
    for (const [bodyKey, bodyValue] of Object.entries(request.body)) {
      if (bodyKey === "photos") {
        if (bodyValue?.length > 0) {
          // yangi rasm larni baza dagi rasm larga qo'shib qo'yiladi
          newUpdates["photos"] = safeParse(dbDataValues["photos"])?.concat(
            bodyValue
          );
        }
      } else {
        // logika shart bo'lmagan field larni shunchaki saqlab ketiladi
        // misol: active: true
        newUpdates[bodyKey] = bodyValue;
      }
    }

    return newUpdates;
  },
};

/**
 * Process deletion of files based on type of data
 * @param {Object|Array} requestBody - Request body containing file paths
 * @param {Array<string>} singularFields - Field names for single files
 * @param {Array<string>} pluralFields - Field names for file arrays
 * @returns {Promise<void>}
 */
async function processDeletionOfFiles(
  requestBody,
  singularFields,
  pluralFields
) {
  if (!requestBody) return;

  if (isObject(requestBody)) {
    await processObjectFileDeletion(requestBody, singularFields, pluralFields);
  } else if (isArray(requestBody)) {
    await processArrayFileDeletion(requestBody, singularFields, pluralFields);
  }
}

/**
 * Process file deletion for object type data
 * @param {Object} requestBody - Object containing file fields
 * @param {Array<string>} singularFields - Field names for single files
 * @param {Array<string>} pluralFields - Field names for file arrays
 * @returns {Promise<void>}
 */
async function processObjectFileDeletion(
  requestBody,
  singularFields,
  pluralFields
) {
  const promises = [];

  for (const field of Object.keys(requestBody)) {
    const fieldValue = requestBody[field];
    if (!fieldValue) continue;

    // Handle singular fields (single file/image deletion)
    if (typeof fieldValue === "string" && singularFields.includes(field)) {
      promises.push(module.exports.deleteFile(fieldValue));
    }

    // Handle plural fields (multiple files/images deletion)
    if (
      isArray(fieldValue) &&
      fieldValue.length > 0
      // && pluralFields.includes(field)
    ) {
      if (pluralFields.includes(field)) {
        if (isAllItemsString(fieldValue)) {
          // If array contains only string paths
          promises.push(
            ...fieldValue.map((filePath) => module.exports.deleteFile(filePath))
          );
        } else if (isAllItemsObject(fieldValue)) {
          // If array contains objects
          for (const object of fieldValue) {
            const nestedFields = [...singularFields, ...pluralFields];
            for (const nestedField of nestedFields) {
              if (typeof object[nestedField] === "string") {
                promises.push(module.exports.deleteFile(object[nestedField]));
              } else if (isArray(object[nestedField])) {
                promises.push(
                  processDeletionOfFiles(
                    object[nestedField],
                    singularFields,
                    pluralFields
                  )
                );
              }
            }
          }
        }
      } else {
        await processArrayFileDeletion(
          fieldValue,
          singularFields,
          pluralFields
        );
      }
    }

    // Recursively process nested objects
    if (
      isObject(fieldValue) &&
      !singularFields.includes(field) &&
      !pluralFields.includes(field)
    ) {
      promises.push(
        processDeletionOfFiles(fieldValue, singularFields, pluralFields)
      );
    }
  }

  await Promise.all(promises);
}

/**
 * Process file deletion for array type data
 * @param {Array} requestBody - Array containing file data
 * @param {Array<string>} singularFields - Field names for single files
 * @param {Array<string>} pluralFields - Field names for file arrays
 * @returns {Promise<void>}
 */
async function processArrayFileDeletion(
  requestBody,
  singularFields,
  pluralFields
) {
  const promises = [];

  if (isAllItemsString(requestBody)) {
    // If array contains only strings (file paths)
    promises.push(
      ...requestBody.map((filePath) => module.exports.deleteFile(filePath))
    );
  } else if (isAllItemsObject(requestBody)) {
    // If array contains objects
    for (const object of requestBody) {
      const nestedFields = [...singularFields, ...pluralFields];
      for (const field of nestedFields) {
        if (typeof object[field] === "string") {
          promises.push(module.exports.deleteFile(object[field]));
        } else if (isArray(object[field])) {
          promises.push(
            processDeletionOfFiles(object[field], singularFields, pluralFields)
          );
        }
      }

      // Process other fields that might contain nested objects
      for (const field of Object.keys(object)) {
        if (!nestedFields.includes(field) && isObject(object[field])) {
          promises.push(
            processDeletionOfFiles(object[field], singularFields, pluralFields)
          );
        }
      }
    }
  }

  await Promise.all(promises);
}
