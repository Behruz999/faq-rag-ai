// routes
const router = require("express").Router();
const authenticate = require("../middlewares/authenticate.middleware.js");
const permissions = require("../middlewares/permission.middleware.js");
const validate = require("express-joi-validation").createValidator({
  passError: true,
});
const Controller = require("../controllers/chroma.controller.js");
// const Validation = require("../validation/chroma.validation.js");

// const permitCreate = permissions("chroma", ["create"]);
// const permitReadAll = permissions("chroma", ["readAll"]);
// const permitRead = permissions("chroma", ["read"]);
// const permitUpdate = permissions("chroma", ["update"]);
// const permitDelete = permissions("chroma", ["delete"]);

// router.use(authenticate); // token check

router.route("/collection").post(
  // permitCreate,
  // validate.body(Validation.createSchema),
  Controller.createCollection
);

router.route("/record").post(
  // permitCreate,
  // validate.body(Validation.createSchema),
  Controller.createRecord
);

router.route("/").get(
  // permitReadAll,
  // validate.query(Validation.getAllSchema),
  Controller.getChromas
);

router.route("/:id").get(
  // permitRead, validate.params(Validation.getOneSchema),
  Controller.getChroma
);

router.route("/:id").put(
  // permitUpdate,
  // validate.params(Validation.getOneSchema),
  // validate.body(Validation.updateSchema),
  Controller.updateChroma
);

router.route("/collection").delete(
  // permitDelete,
  // validate.params(Validation.deleteSchema),
  Controller.deleteChroma
);

module.exports = router;
