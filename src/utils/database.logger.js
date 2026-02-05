const moment = require("moment");
const jwt = require("jsonwebtoken");
const { UserModel } = require("../models/user.model");
// const { RecordLogModel } = require("../models/recordLog.model");

async function logRequest(message, options) {
  const globalKeys = {
    userDoc: options?.userDoc || null,
    currentTime: moment().format("YYYY-MM-DD HH:mm:ss"),
  };
  try {
    // if (options?.token) {
    //   try {
    //     let decoded = await jwt.verify(
    //       options?.token,
    //       process.env?.TOKEN_SECRET_KEY
    //     );

    //     options.request.user = decoded;
    //   } catch (error) {
    //     console.log("Logdagi token yechishda xatolik >>>>", error?.message);
    //   }
    // }
    if (options?.request?.user?._id) {
      const userDoc = await UserModel.findById(
        options?.request?.user?._id
      ).exec();

      if (userDoc) {
        globalKeys.userDoc = userDoc;
      }
    }
    const data = {
      region: globalKeys.userDoc?.region || null, // shaxar/tumanlar
      project: options?.project || null, // loyiha idsi
      user: globalKeys.userDoc?._id || "Anonim", // tokendan yechilgan user datasi
      userSection: globalKeys.userDoc?.section || null, // loyiha idsi
      headers: options?.request?.headers, // request.headers
      body: options?.request?.body || null, // request.body
      error: options?.error || null, // xatolikni to'liq tafsilotlari
      ip: options?.request?.headers["x-forwarded-for"] || "local",
      // ip: clientInfo?.ip,
      date: globalKeys.currentTime, // YYYY-MM-DD HH:mm:ss
      statusCode: options?.statusCode, // server qaytargan status kod
      method: options?.request?.method, // so'rov metodi > POST, PUT, GET, ...
      url: options?.request?.originalUrl, // so'rov qilingan url
      message: message || "Noma’lum amal", // so'rovning maqsadi
      platform: options?.platform || null,
      category: options?.category || null,
    };

    // if (options?.request?.user) {
    //   data["user"] = {
    //     _id: options?.request?.user?._id,
    //     role: options?.request?.user?.role,
    //     ...options?.request?.user?.title,
    //   };
    // }

    await RecordLogModel.create(data);
  } catch (err) {
    console.error(err, "- error on log writing");
  }
}

module.exports = { logRequest };
