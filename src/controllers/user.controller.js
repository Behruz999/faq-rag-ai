// controllers
const { ErrorHandler } = require("../utils/error.js");
const { UserModel } = require("../models/user.model.js");

module.exports = {
  createUser: async (req, res, next) => {
    try {
      const { email } = req.body;
      const doc = await UserModel.findOne({ email }).exec();

      if (doc) {
        return res
          .status(400)
          .json({ message: "User with this email already exists" });
      }
      await UserModel.create(req.body);
      return res.status(201).json({ message: "success" });
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to add new User " + err));
    }
  },

  getUsers: async (req, res, next) => {
    try {
      const { page, limit, search, role, active } = req.query;
      let query = {};
      const response = { data: [] };

      if (search?.trim()) {
        const safeSearch = search.trim();

        query = {
          $or: [
            { firstname: { $regex: safeSearch, $options: "i" } },
            { lastname: { $regex: safeSearch, $options: "i" } },
            // { middleName: { $regex: safeSearch, $options: "i" } },
          ],
        };
      }
      if (role) {
        query["role"] = role;
      }
      //  else {
      //   query["role"] = { $ne: "admin" };
      // }
      // if (typeof active === "boolean") {
      //   query["active"] = active;
      // } else {
      //   query["active"] = true;
      // }
      if (page && limit) {
        const options = {
          sort: { createdAt: -1 },
          page,
          limit,
          // populate: [
          //   { path: "section", select: ["title"], strictPopulate: false },
          // ],
          select: ["-createdAt", "-updatedAt"],
        };
        response.data = await UserModel.paginate(query, options);
      } else {
        response.data = await UserModel.find(query, {
          createdAt: 0,
          updatedAt: 0,
        })
          .sort({ createdAt: -1 })
          // .populate([
          //   { path: "section", select: ["title"], strictPopulate: false },
          // ])
          .exec();
      }

      res.status(200).json(response.data);
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to get Users " + err));
    }
  },

  getUser: async (req, res, next) => {
    try {
      const doc = await UserModel.findById(req.params?.id)
        // .populate([
        //   { path: "section", select: ["title"], strictPopulate: false },
        // ])
        .exec();

      if (!doc) throw new ErrorHandler(404, "User not found");
      res.status(200).json(doc);
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(statusCode, "Failed to get User " + err, specialCode)
      );
    }
  },

  updateUser: async (req, res, next) => {
    try {
      // const user = await UserService.updateUser(req.params.id, req.body);
      const doc = await UserModel.findByIdAndUpdate(req.params?.id, req.body, {
        new: true,
        runValidators: true,
      }).exec();

      if (!doc) throw new ErrorHandler(404, "User not found");
      return res.status(200).json({ message: "success" });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to update User " + err,
          specialCode
        )
      );
    }
  },

  deleteUser: async (req, res, next) => {
    try {
      const doc = await UserModel.findByIdAndDelete(req.params?.id);
      // const doc = await UserModel.findByIdAndUpdate(req.params?.id, {
      //   active: false,
      // }).exec();

      if (!doc) throw new ErrorHandler(404, "User not found");
      return res.status(200).json({ message: "success" });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to delete User " + err,
          specialCode
        )
      );
    }
  },
};
