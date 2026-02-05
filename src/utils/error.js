const winston = require("./winston.logger");
// const { logRequest } = require("./database.logger");
const { rollbackFileUploads } = require("./deletionFn");

class ErrorHandler extends Error {
  constructor(statusCode, message, code, options = {}) {
    super();
    this.statusCode = statusCode;
    this.message = message;
    this.code = code;
    this.options = options;
  }
}

const handleError = (err, req, res) => {
  const isValidationError = err?.error?.isJoi;
  if (req?.files) rollbackFileUploads(req.body);
  if (err?.statusCode == 400 && !isValidationError)
    err.errorType = "BAD_REQUEST";
  if (err?.statusCode == 401) err.errorType = "UNAUTHORIZED";
  if (err?.statusCode == 402) err.errorType = "PAYMENT_REQUIRED";
  if (err?.statusCode == 403) err.errorType = "FORBIDDEN";
  if (err?.statusCode == 404) err.errorType = "NOT_FOUND";
  if (err?.statusCode == 409) err.errorType = "CONFLICT";
  if (err?.code == null) delete err.code;
  if (isValidationError) {
    const unifiedErrorMessage = err.error.details
      .map((detail) => detail.message)
      .join(" and ");
    err.message = unifiedErrorMessage;
    err.statusCode = 400;
    err.errorType = "VALIDATION_ERROR";
  }
  const errorResponse = { status: "Error" };
  errorResponse["statusCode"] = err?.statusCode ? err?.statusCode : 500;
  errorResponse["message"] = err?.message ? err?.message : "Server xatoligi";
  errorResponse["errorType"] = err?.errorType
    ? err?.errorType
    : "INTERNAL_SERVER_ERROR";
  if (err?.code) errorResponse["code"] = err.code;
  const response = errorResponse;

  if (errorResponse?.errorType === "VALIDATION_ERROR" && req.method != "GET") {
    const startPoint = req.originalUrl?.split("/")[5];
    // startPoint:
    // [
    //   'https:',
    //   '',
    //   'test3.softlab.uz',
    //   'api',
    //   'v1',
    //   'mobile',
    //   'auth',
    //   'supervisors',
    //   'login'
    // ]
    // logRequest("So‘rov validatsiyadan o‘ta olmadi", {
    //   platform: startPoint == "mobile" ? 2 : 1,
    //   category: 107, // validatsiya xatolik
    //   error: err?.message ? { message: err?.message } : err,
    //   statusCode: 400,
    //   request: req,
    // });
  }
  winston.error(
    `${errorResponse?.statusCode} - ${errorResponse?.message} - ${err?.stack}`
  ); // log faylga yozib qo'yiladi
  res.status(errorResponse?.statusCode).json(response);
};

module.exports = {
  ErrorHandler,
  handleError,
};

// const winston = require("./winston.logger");
// const { JoiValidationError } = require("express-joi-validation"); // << BU JOYNI TUZATISH KERAK

// class ErrorHandler extends Error {
//   constructor(statusCode, message, code) {
//     super();
//     this.statusCode = statusCode;
//     this.message = message;
//     this.code = code;
//   }
// }

// const handleError = (err, res) => {
//   // JOI xatolarini aniqlash (JoiValidationError o‘rniga)
//   if (err && err.error && err.error.isJoi) {
//     const unifiedErrorMessage = err.error.details
//       .map((detail) => detail.message)
//       .join(" and ");
//     err.message = unifiedErrorMessage;
//     err.statusCode = 400;
//     err.code = "VALIDATION_ERROR";
//   }

//   const statusCode = err.statusCode || 500;
//   const message = err.message || "Server xatoligi.";
//   const code = err.code || "INTERNAL_SERVER_ERROR";

//   winston.error(`${statusCode} - ${message} - ${err.stack}`);

//   res.status(statusCode).json({
//     status: "Error",
//     statusCode,
//     message,
//     code,
//   });
// };

// module.exports = {
//   ErrorHandler,
//   handleError,
// };
