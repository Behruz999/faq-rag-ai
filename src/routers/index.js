const router = require("express").Router();
const FaqRouter = require("./faq.router.js");
const UserRouter = require("./user.router.js");
const ChatRouter = require("./chat.router.js");
const ChromaRouter = require("./chroma.router.js");

router.use("/faqs", FaqRouter);
router.use("/users", UserRouter);
router.use("/chats", ChatRouter);
router.use("/chroma", ChromaRouter);

module.exports = router;
