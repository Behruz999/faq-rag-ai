// routes
const router = require("express").Router();
const authenticate = require("../middlewares/authenticate.middleware.js");
const permissions = require("../middlewares/permission.middleware.js");
const validate = require("express-joi-validation").createValidator({
  passError: true,
});
const Controller = require("../controllers/chat.controller.js");
// const Validation = require("../validation/chat.validation.js");

// const permitCreate = permissions("chat", ["create"]);
// const permitReadAll = permissions("chat", ["readAll"]);
// const permitRead = permissions("chat", ["read"]);
// const permitUpdate = permissions("chat", ["update"]);
// const permitDelete = permissions("chat", ["delete"]);

// router.use(authenticate); // token check

router.route("/").post(
  // permitCreate,
  // validate.body(Validation.createSchema),
  Controller.createChat
);

router.route("/").get(
  // permitReadAll,
  // validate.query(Validation.getAllSchema),
  Controller.getChats
);

router.route("/:id").get(
  // permitRead, validate.params(Validation.getOneSchema),
  Controller.getChat
);

router.route("/:id").put(
  // permitUpdate,
  // validate.params(Validation.getOneSchema),
  // validate.body(Validation.updateSchema),
  Controller.updateChat
);

router.route("/:id").delete(
  // permitDelete,
  // validate.params(Validation.deleteSchema),
  Controller.deleteChat
);

module.exports = router;
