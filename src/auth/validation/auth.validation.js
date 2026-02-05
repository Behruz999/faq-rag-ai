const Joi = require("joi");

module.exports = {
  studentAuth: Joi.object({
    seria: Joi.string()
      .regex(/^[A-Z]{2}$/)
      .messages({ "string.pattern.base": `Passport seria must have 2 symbol.` })
      .required(),

    number: Joi.string()
      .regex(/^[0-9]{7}$/)
      .messages({
        "string.pattern.base": `Passport number must have 7 digits.`,
      })
      .required(),

    birthday: Joi.string().required(),
  }),
};
