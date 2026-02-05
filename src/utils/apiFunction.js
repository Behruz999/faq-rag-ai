const { ErrorHandler } = require("../utils/error");
const { StudentModel } = require("../models/student.model");

async function checkStudentValidity(studentId) {
  try {
    // if (userCheck.status === 1) {
    //   throw new ErrorHandler(409, "Student credentials not found", "ST101");
    // } else if (userCheck.status === 2) {
    //   throw new ErrorHandler(404, "Student not found", "ST100");
    // } else if (userCheck.status === 3) {
    //   throw new ErrorHandler(409, "Student credentials not found", "ST102");
    // } else if (userCheck.status === 4) {
    //   throw new ErrorHandler(
    //     409,
    //     "Something went wrong with Student validity check",
    //     "ST103"
    //   );
    // }
    if (!studentId)
      throw new ErrorHandler(409, "Student credentials not found", "ST101"); // student id topilmadi
    const studentDoc = await StudentModel.findById(studentId).exec();

    if (!studentDoc) throw new ErrorHandler(404, "Student not found", "ST100"); // student topilmadi
    if (!studentDoc?.permittedUntil)
      throw new ErrorHandler(409, "Student reached his limit term", "ST102"); // studentning o'qishga berilgan vaqti tugadi
    if (!studentDoc?.tariff)
      throw new ErrorHandler(
        409,
        "Problem with Tariff attached to Student",
        "ST103"
      ); // studentning o'qishga berilgan vaqti tugadi
    // if (!studentId) return { ok: false, status: 1 }; // student id topilmadi
    // const studentDoc = await StudentModel.findById(studentId).exec();

    // if (!studentDoc) return { ok: false, status: 2 }; // student topilmadi
    // if (!studentDoc?.permittedUntil) return { ok: false, status: 3 }; // studentning o'qishga berilgan vaqti tugadi
    return {
      ok: true,
      tariffId: studentDoc?.tariff,
      userId: studentDoc?._id,
      subjectId: studentDoc?.subject,
    };
  } catch (err) {
    console.log(err, "- error on checkStudentValidity");
    const statusCode = err?.statusCode || 409;
    const specialCode = err?.code || "ST104";
    const message =
      err?.message || "Something went wrong with Student validity check";
    // return { ok: false, status: 4 }; // kutilmagan xatolik
    throw new ErrorHandler(statusCode, message, specialCode); // kutilmagan xatolik
  }
}

module.exports = { checkStudentValidity };
