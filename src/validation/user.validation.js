const Joi = require("joi");

module.exports = {
  createSchema: Joi.object({
    firstname: Joi.string().min(3).max(200).required(),
    lastname: Joi.string().min(3).max(200).required(),
    // middlename: Joi.string().min(3).max(200).required(),
    email: Joi.string().required(),
    password: Joi.string().required(),
    role: Joi.string().min(5).max(50).optional(),
    // active: Joi.boolean().optional(),
  }),

  getAllSchema: Joi.object({
    search: Joi.string().optional(),
    // language: Joi.string().valid("UZL", "RUS", ).optional(),
    active: Joi.boolean().optional(),
    phone: Joi.string().min(9).max(9).optional(),
    role: Joi.string().min(5).max(50).optional(),
    section: Joi.string().optional(),
    address: Joi.string().optional(),
  }),

  getAllPaginateSchema: Joi.object({
    page: Joi.number().optional(),
    limit: Joi.number().optional(),
    search: Joi.string().optional(),
    // language: Joi.string().valid("UZL", "RUS", ).optional(),
    active: Joi.boolean().optional(),
    phone: Joi.string().min(9).max(9).optional(),
    role: Joi.string().min(5).max(50).optional(),
    section: Joi.string().optional(),
    address: Joi.string().optional(),
  }),

  getOneSchema: Joi.object({
    id: Joi.string().required(),
    // language: Joi.string().valid("UZL", "RUS",).optional(),
  }),

  updateSchema: Joi.object({
    firstname: Joi.string().min(3).max(200).optional(),
    lastname: Joi.string().min(3).max(200).optional(),
    // middlename: Joi.string().min(3).max(200).optional(),
    email: Joi.string().optional(),
    password: Joi.string().optional(),
    role: Joi.string().min(5).max(50).optional(),
    // active: Joi.boolean().optional(),
  }),

  deleteSchema: Joi.object({ id: Joi.string().required() }),

  resetPasswordSchema: Joi.object({
    email: Joi.string().required(),
    password: Joi.string().required(),
  }),
};
