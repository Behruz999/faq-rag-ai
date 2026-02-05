const env = process.env;
const nodemailer = require("nodemailer");
const { secondsToWholeMinutes } = require("./functions");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  // service: "gmail", // Implies host: "smtp.gmail.com", port: 465, secure: true
  auth: { user: env?.EMAIL, pass: env?.EMAIL_PASS },
  // timeout: 10000, // 10-second timeout
  // logger: true, // Enable detailed logs
  // debug: true,
});

async function sendEmail({
  email,
  generatedCode,
  expireMinute,
  emailTemplate,
  title,
}) {
  // try {
  const emailMessage =
    emailTemplate ||
    `Hisobingizni faollashtirish uchun quyidagi tasdiqlash kodidan foydalaning:` +
      `\n${generatedCode}` +
      `\nUshbu kod ${secondsToWholeMinutes(
        expireMinute
      )} daqiqa davomida amal qiladi.` +
      `\nAgar siz bu so‘rovni yubormagan bo‘lsangiz, iltimos, bu xabarni e’tiborsiz qoldiring.`;
  const mailOptions = {
    from: env?.EMAIL,
    to: email,
    subject: title || `Tasdiqlash kodingiz – Interaktiv Dars`,
    text: emailMessage,
  };

  const info = await transporter.sendMail(mailOptions);
  // info:
  // messageId: Yuborilgan xabarning yagona identifikatori.
  // envelope: Yuboruvchi va qabul qiluvchilar manzillarini o'z ichiga olgan ob'ekt.
  // accepted: Elektron pochta muvaffaqiyatli yuborilgan manzillar ro'yxati.
  // rejected: Yuborish muvaffaqiyatsiz bo'lgan manzillar ro'yxati.
  // response: SMTP serveridan olingan javob xabari.
  console.log("Email yuborildi:", info?.response);
  return info;
  // } catch (err) {
  //   console.log(err, "- error on sending email");
  //   return { ...err, is_error: true }; // is_error error chiqganda osonroq ushlab olish (aniqlash) uchun qo'shilgan
  // }
}

module.exports = { sendEmail };
