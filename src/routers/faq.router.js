// routes
const router = require("express").Router();
const authenticate = require("../middlewares/authenticate.middleware.js");
const permissions = require("../middlewares/permission.middleware.js");
const validate = require("express-joi-validation").createValidator({
  passError: true,
});
const Controller = require("../controllers/faq.controller.js");
// const Validation = require("../validation/faq.validation.js");

// const permitCreate = permissions("faq", ["create"]);
// const permitReadAll = permissions("faq", ["readAll"]);
// const permitRead = permissions("faq", ["read"]);
// const permitUpdate = permissions("faq", ["update"]);
// const permitDelete = permissions("faq", ["delete"]);

// router.use(authenticate); // token check

router.route("/").post(
  // permitCreate,
  // validate.body(Validation.createSchema),
  Controller.createFaq
);

router.route("/").get(
  // permitReadAll,
  // validate.query(Validation.getAllSchema),
  Controller.getFaqs
);

router.route("/:id").get(
  // permitRead, validate.params(Validation.getOneSchema),
  Controller.getFaq
);

router.route("/:id").put(
  // permitUpdate,
  // validate.params(Validation.getOneSchema),
  // validate.body(Validation.updateSchema),
  Controller.updateFaq
);

router.route("/:id").delete(
  // permitDelete,
  // validate.params(Validation.deleteSchema),
  Controller.deleteFaq
);

module.exports = router;
