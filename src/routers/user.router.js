// routes/api/user.route.js
const router = require("express").Router();
const authenticate = require("../middlewares/authenticate.middleware");
// const permissions = require("../middlewares/permission.middleware.js");
// const validate = require("express-joi-validation").createValidator({
//   passError: true,
// });
const Controller = require("../controllers/user.controller.js");
// const Validation = require("../validation/user.validation.js");

// const permitCreate = permissions("user", ["create"]);
// const permitReadAll = permissions("user", ["readAll"]);
// const permitRead = permissions("user", ["read"]);
// const permitUpdate = permissions("user", ["update"]);
// const permitDelete = permissions("user", ["delete"]);

router.use(authenticate); // token check

router.route("/").post(
  // permitCreate,
  // validate.body(Validation.createSchema),
  Controller.createUser
);

router.route("/").get(
  // permitReadAll,
  // validate.query(Validation.getAllSchema),
  Controller.getUsers
);

router.route("/:id").get(
  // permitRead,
  // validate.params(Validation.getOneSchema),
  Controller.getUser
);

router.route("/:id").put(
  // permitUpdate,
  // validate.params(Validation.getOneSchema),
  // validate.body(Validation.updateSchema),
  Controller.updateUser
);

router.route("/:id").delete(
  // permitDelete,
  // validate.params(Validation.deleteSchema),
  Controller.deleteUser
);

module.exports = router;
