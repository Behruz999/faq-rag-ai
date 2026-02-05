const env = process.env;
const moment = require("moment");
const { ErrorHandler } = require("../../utils/error.js");
const { UserModel } = require("../../models/user.model.js");
const jwt = require("jsonwebtoken");

const tokenSecretKey = env?.TOKEN_SECRET_KEY;
const tokenExpiration = env?.TOKEN_ADMIN_EXPIRESIN;
const superAdminUsername = env?.ADMIN_USERNAME;
const superAdminPassword = env?.ADMIN_PASSWORD;

module.exports = {
  // login
  userLogin: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const doc = await UserModel.findOne({ email }).exec();

      if (!doc) {
        throw new ErrorHandler(
          409,
          "It looks like you haven’t signed up",
          "A100"
        );
      }
      // if (!doc?.active) {
      //   return res.status(400).json({ message: "You are not active" });
      // }
      if (doc?.password !== password) {
        throw new ErrorHandler(
          409,
          "The Email or Password is incorrect",
          "A101"
        );
      }
      const payload = {
        _id: doc?._id,
        role: doc?.role,
        title: {
          firstname: doc?.firstname,
          lastname: doc?.lastname,
          email: doc?.email,
        },
      };
      const accessToken = jwt.sign(payload, tokenSecretKey, {
        algorithm: "HS256",
        expiresIn: tokenExpiration,
      });
      return res.status(200).json({ token: accessToken });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to authenticate " + err,
          specialCode
        )
      );
    }
  },

  // login (super admin)
  superAdminLogin: async (req, res, next) => {
    try {
      const { login, password } = req.body;

      if (login !== superAdminUsername || password !== superAdminPassword) {
        throw new ErrorHandler(400, "Login or passsword is not match");
      }
      const payload = {
        _id: null,
        title: login,
        role: "admin",
      };
      const accessToken = jwt.sign(payload, tokenSecretKey, {
        algorithm: "HS256",
        expiresIn: tokenExpiration,
      });
      req.user = payload;
      return res.status(200).json({ token: accessToken });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to authenticate admin (super) " + err,
          specialCode
        )
      );
    }
  },
};
