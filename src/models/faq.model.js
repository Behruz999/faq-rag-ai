const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

// AI ga o'qitilgan savol-javoblar
const FaqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "question is required"],
    },
    answer: {
      type: String,
      required: [true, "answer is required"],
    },
    questionEmbedding: {
      type: Array,
      default: [],
    },
  },
  { timestamps: true }
);

FaqSchema.plugin(mongoosePaginate);
FaqSchema.plugin(aggregatePaginate);

const FaqModel = mongoose.model("Faq", FaqSchema);

module.exports = {
  FaqModel,
  FaqSchema,
};
