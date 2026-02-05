const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

// AI ga so'rov qilgan foydalanuvchilar sessiyalari
const ChatSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: [true, "sessionId is required"],
    },
    clientQuestion: {
      type: String,
      required: [true, "clientQuestion is required"],
    },
    aiAnswer: {
      type: String,
      // required: [true, "answer is required"],
      default: null,
    },
  },
  { timestamps: true }
);

ChatSchema.plugin(mongoosePaginate);
ChatSchema.plugin(aggregatePaginate);

const ChatModel = mongoose.model("Chat", ChatSchema);

module.exports = {
  ChatModel,
  ChatSchema,
};
