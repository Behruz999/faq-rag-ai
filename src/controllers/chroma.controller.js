// controllers
const { ErrorHandler } = require("../utils/error.js");
// const { ChromaModel } = require("../models/chroma.model.js");
const chroma = require("../config/chromaClient.js");

module.exports = {
  createCollection: async (req, res, next) => {
    try {
      const { name, metadata, dimension } = req.body;
      const response = await chroma.post("/collections", { name, metadata, dimension: dimension || 1536 });
      return res.json(response.data);
    } catch (err) {
      return next(
        new ErrorHandler(400, "Failed to add Chroma Collection " + err)
      );
    }
  },

  // (chroma db) bazaga ma'lumot qo'shish
  createRecord: async (req, res, next) => {
    try {
      const { collection, ids, embeddings, documents, metadatas } = req.body;
      const response = await chroma.post(`/collections/${collection}/add`, {
        ids,
        embeddings,
        documents,
        metadatas,
      });
      return res.json(response.data);
    } catch (err) {
      return next(
        new ErrorHandler(400, "Failed to add Data to Chroma Collection " + err)
      );
    }
  },

  getChromas: async (req, res, next) => {
    try {
      const { page, limit } = req.query;
      let query = {};
      const response = { data: [] };

      if (page && limit) {
        const options = {
          page,
          limit,
          select: ["-createdAt", "-updatedAt"],
          sort: { createdAt: -1 },
        };
        response.data = await ChromaModel.paginate(query, options);
      } else {
        response.data = await ChromaModel.find(query, {
          createdAt: 0,
          updatedAt: 0,
        })
          .sort({ createdAt: -1 })
          .exec();
      }
      return res.status(200).json(response.data);
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to get Chromas " + err));
    }
  },

  getChroma: async (req, res, next) => {
    try {
      const doc = await ChromaModel.findById(req.params?.id)
        // .select(["title", "desc"])
        .exec();

      if (!doc) throw new ErrorHandler(404, "Chroma not found");
      return res.status(200).json(doc);
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to get Chroma " + err));
    }
  },

  updateChroma: async (req, res, next) => {
    try {
      const doc = await ChromaModel.findByIdAndUpdate(
        req.params?.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      ).exec();

      if (!doc) throw new ErrorHandler(404, "Chroma not found");
      return res.status(200).json({ message: "success" });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to update Chroma " + err,
          specialCode
        )
      );
    }
  },

  deleteChroma: async (req, res, next) => {
    try {
      await chroma.delete(`collections/${req.query?.name}`);
      return res.status(200).json({ message: "success" });
    } catch (err) {
      console.log(err)
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to delete Chroma " + err,
          specialCode
        )
      );
    }
  },
};
