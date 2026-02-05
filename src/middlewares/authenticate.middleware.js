const env = process.env;
const jwt = require("jsonwebtoken");
const { promisify } = require("util");
const verifyAsync = promisify(jwt.verify);
const { ErrorHandler } = require("../utils/error.js");
const { UserModel } = require("../models/user.model.js");
// const { safeParse } = require("../utils/functions.js");
// const redisClient = require("../config/redis.js");

module.exports = async function (req, res, next) {
  try {
    const bearerHeader = req.headers["authorization"];

    if (!bearerHeader) {
      return next(new ErrorHandler(403, "Error: Token is required", "A110"));
    }
    const bearer = bearerHeader.split(" ");
    const bearerToken = bearer[1];
    // const decoded = await jwt.verifyAsync(
    //   bearerToken,
    //   env?.TOKEN_SECRET_KEY
    // );

    // if (!decoded) {
    //   return next(new ErrorHandler(403, "Error: Token is not valid", "A111"));
    // }
    let decoded;
    try {
      decoded = await verifyAsync(bearerToken, env?.TOKEN_SECRET_KEY);
    } catch (err) {
      console.log(err, "- errr");
      throw new ErrorHandler(
        401,
        "Error: Token is not valid " + err?.message || err,
        "A111"
      );
    }
    // if (!decoded) {
    //   return next(new ErrorHandler(403, "Error: Token is not valid", "A111"));
    // }

    const isSuperAdmin = decoded?._id === null;

    if (isSuperAdmin || decoded?.role == "admin") {
      req.user = decoded;
      return next();
    }
    const userDoc = UserModel.findById(decoded?._id).exec();

    if (!userDoc) {
      return next(new ErrorHandler(403, "Foydalanuvchi topilmadi", "A113"));
    }

    // if (userDoc && userDoc.active === false) {
    //   return next(new ErrorHandler(403, "User faol emas", "A113"));
    // }

    req.user = decoded;
    return next();
  } catch (err) {
    const statusCode = err?.statusCode || 403;
    const specialCode = err?.code || null;
    return next(
      new ErrorHandler(
        statusCode,
        "Error: Authorization failed " + err?.message || err,
        specialCode
      )
    );
  }
};
