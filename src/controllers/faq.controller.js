// controllers
const { ErrorHandler } = require("../utils/error.js");
const { FaqModel } = require("../models/faq.model.js");
const { getEmbedding, textToEmbedding } = require("../config/openAI.js");
const chroma = require("../config/chromaClient.js");

module.exports = {
  createFaq: async (req, res, next) => {
    try {
      // const vector = textToEmbedding(faqDoc.question);
      const vector = await getEmbedding(req.body.question);
      req.body.questionEmbedding = vector;
      const faqDoc = await FaqModel.create(req.body);

      console.log(vector, 1);
      // console.log(vector.length, 2);
      console.log(
        {
          ids: [faqDoc._id.toString()],
          embeddings: [vector].length, // should be 1
          embeddingsDim: vector.length, // should match embedding dimension (1536)
          documents: [faqDoc.question].length, // 1
          metadatas: [{ answer: faqDoc.answer }].length, // 1
        },
        3
      );
      const list = await chroma.get("/collections");
      // console.log(list.data, 1);
      const collectionId =
        list.data.find((col) => col.name == "faqs")?.id ?? null;

      if (!collectionId) {
        return res
          .status(404)
          .json({ message: "Create collection before inserting" });
      }
      await chroma.post(`/collections/${collectionId}/delete`, {
        ids: null,
        where: null,
      });
      const response = await chroma.post(`/collections/${collectionId}/add`, {
        // ids: ["faq-test-1"],
        ids: [faqDoc._id.toString()],
        // embeddings: [Array(1536).fill(0.01)],
        embeddings: vector,
        // documents: ["What is your return policy?"],
        documents: [faqDoc.question],
        // metadatas: [{ answer: "You can return within 30 days" }],
        metadatas: [{ answer: faqDoc.answer }],
      });
      console.log(222);
      // console.log(response, 4);
      return res
        .status(201)
        .json({ message: "success", response: response.data });
    } catch (err) {
      console.log(err, '- mess')
      if (err?.code === "ECONNREFUSED") {
        return res.status(500).json({ message: "Chroma DB is turned off" });
      }
      return next(new ErrorHandler(400, "Failed to add Faq " + err));
    }
  },

  getFaqs: async (req, res, next) => {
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
        response.data = await FaqModel.paginate(query, options);
      } else {
        response.data = await FaqModel.find(query, {
          createdAt: 0,
          updatedAt: 0,
        })
          .sort({ createdAt: -1 })
          .exec();
      }
      return res.status(200).json(response.data);
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to get Faqs " + err));
    }
  },

  getFaq: async (req, res, next) => {
    try {
      const doc = await FaqModel.findById(req.params?.id)
        // .select(["title", "desc"])
        .exec();

      if (!doc) throw new ErrorHandler(404, "Faq not found");
      return res.status(200).json(doc);
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to get Faq " + err));
    }
  },

  updateFaq: async (req, res, next) => {
    try {
      const doc = await FaqModel.findByIdAndUpdate(req.params?.id, req.body, {
        new: true,
        runValidators: true,
      }).exec();

      if (!doc) throw new ErrorHandler(404, "Faq not found");
      return res.status(200).json({ message: "success" });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(statusCode, "Failed to update Faq " + err, specialCode)
      );
    }
  },

  deleteFaq: async (req, res, next) => {
    try {
      const doc = await FaqModel.findByIdAndDelete(req.params?.id);
      // const doc = await FaqModel.findByIdAndUpdate(req.params?.id, {
      //   active: false,
      // });

      if (!doc) throw new ErrorHandler(404, "Faq not found");
      return res.status(200).json({ message: "success" });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(statusCode, "Failed to delete Faq " + err, specialCode)
      );
    }
  },
};
