// controllers
const { ErrorHandler } = require("../utils/error.js");
const { ChatModel } = require("../models/chat.model.js");
const {
  openai,
  getEmbedding,
  textToEmbedding,
} = require("../config/openAI.js");
const chroma = require("../config/chromaClient.js");
const { generate } = require("../config/ollamaService.js");

module.exports = {
  createChat: async (req, res, next) => {
    try {
      const chatDoc = await ChatModel.create(req.body);
      const userQuestion = chatDoc.clientQuestion;
      const vector = await getEmbedding(userQuestion, "bge-m3:567m");
      // const vector = textToEmbedding(userQuestion);
      const list = await chroma.get("/collections");
      const collectionId =
        list.data.find((col) => col.name == "faqs")?.id ?? null;

      if (!collectionId) {
        return res
          .status(404)
          .json({ message: "Create collection before inserting" });
      }
      // Query Chroma
      const result = await chroma.post(`/collections/${collectionId}/query`, {
        query_embeddings: vector,
        // query_embeddings: [vector],
        n_results: 1,
      });
      // console.log(JSON.stringify(result.data, null, 2), 103);
      // Return closest match's answer
      const answer = result.data.metadatas[0][0].answer;
      const distance = result.data.distances[0][0];
      const similarityPercent = (1 - distance) * 100;
      // console.log(similarityPercent, 100);
      console.log(similarityPercent.toFixed(2), 104);
      // console.log(vector, 101);
      console.log(answer, 102);

      if (similarityPercent >= 80) {
        await ChatModel.findByIdAndUpdate(chatDoc._id, { aiAnswer: answer });
        return res.status(200).json({ answer });
      }
      const promptEn =
        `Answer the question if you are confident.\n` +
        `If you are unsure, say "I don't know".\n` +
        `QUESTION: ${userQuestion}`;
      const promptUz =
        `Agar savolga ishonch bilan javob bera olsang, javob ber.\n` +
        `Agar ishonching bo‘lmasa yoki aniq bilmasang, "Bilmayman" deb ayt.\n` +
        `SAVOL: ${userQuestion}`;
      const modelAnswer = await generate({
        prompt: promptUz,
        model: "mistral:7b",
      });
      console.log(modelAnswer, 105);
      await ChatModel.findByIdAndUpdate(chatDoc._id, { aiAnswer: modelAnswer });
      return res.status(200).json({ answer: modelAnswer });
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to add Chat " + err));
    }
  },

  getChats: async (req, res, next) => {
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
        response.data = await ChatModel.paginate(query, options);
      } else {
        response.data = await ChatModel.find(query, {
          createdAt: 0,
          updatedAt: 0,
        })
          .sort({ createdAt: -1 })
          .exec();
      }
      return res.status(200).json(response.data);
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to get Chats " + err));
    }
  },

  getChat: async (req, res, next) => {
    try {
      const doc = await ChatModel.findById(req.params?.id)
        // .select(["title", "desc"])
        .exec();

      if (!doc) throw new ErrorHandler(404, "Chat not found");
      return res.status(200).json(doc);
    } catch (err) {
      return next(new ErrorHandler(400, "Failed to get Chat " + err));
    }
  },

  updateChat: async (req, res, next) => {
    try {
      const doc = await ChatModel.findByIdAndUpdate(req.params?.id, req.body, {
        new: true,
        runValidators: true,
      }).exec();

      if (!doc) throw new ErrorHandler(404, "Chat not found");
      return res.status(200).json({ message: "success" });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to update Chat " + err,
          specialCode
        )
      );
    }
  },

  deleteChat: async (req, res, next) => {
    try {
      const doc = await ChatModel.findByIdAndDelete(req.params?.id);
      // const doc = await ChatModel.findByIdAndUpdate(req.params?.id, {
      //   active: false,
      // });

      if (!doc) throw new ErrorHandler(404, "Chat not found");
      return res.status(200).json({ message: "success" });
    } catch (err) {
      const statusCode = err?.statusCode || 400;
      const specialCode = err?.code || null;
      return next(
        new ErrorHandler(
          statusCode,
          "Failed to delete Chat " + err,
          specialCode
        )
      );
    }
  },
};
