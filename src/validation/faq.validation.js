const Joi = require("joi");

module.exports = {
  createSchema: Joi.object({
    question: Joi.string().required(),
    answer: Joi.string().required(),
    // active: Joi.boolean().optional(),
  }),

  getAllSchema: Joi.object({
    search: Joi.string().optional(),
    active: Joi.boolean().optional(),
  }),

  getAllPaginateSchema: Joi.object({
    page: Joi.number().required(),
    limit: Joi.number().required(),
    search: Joi.string().optional(),
    active: Joi.boolean().optional(),
  }),

  getOneSchema: Joi.object({
    id: Joi.string().required(),
  }),

  updateSchema: Joi.object({
    question: Joi.string().optional(),
    answer: Joi.string().optional(),
    // active: Joi.boolean().optional(),
  }),

  deleteSchema: Joi.object({
    id: Joi.string().required(),
  }),
};
