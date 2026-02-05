const router = require("express").Router();

const AuthRouter = require("./auth/routers");
const AdminRouter = require("./routers/index");

router.use("/auth", AuthRouter);
router.use("/admin", AdminRouter);

module.exports = router;
