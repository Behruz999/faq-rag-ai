// routes/api/user.route.js
const router = require("express").Router();
const validate = require("express-joi-validation").createValidator({
  passError: true,
});
const UserController = require("./user.router.js");

router.use("/user", UserController);

module.exports = router;
