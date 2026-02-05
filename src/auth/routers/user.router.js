// routes/api/user.route.js
const router = require("express").Router();
const validate = require("express-joi-validation").createValidator({
  passError: true,
});
const Controller = require("../controllers/user.controller.js");

router.route("/super-admin").post(
  // validate.body(createSchema),
  Controller.superAdminLogin
);

router.route("/email").post(
  // validate.body(createSchema),
  Controller.userLogin
);

module.exports = router;
