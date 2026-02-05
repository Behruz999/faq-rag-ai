const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

// tizim foydalanuvchilari (boshqaruvchilar)
const UserSchema = new mongoose.Schema(
  {
    firstname: {
      type: String,
      minlength: 3,
      maxlength: 200,
      required: [true, "firstName is required"],
    },
    lastname: {
      type: String,
      minlength: 3,
      maxlength: 200,
      required: [true, "lastName is required"],
    },
    email: {
      type: String,
      unique: true,
      required: [true, "email is required"],
    },
    password: {
      type: String,
      required: [true, "password is required"],
    },
    role: {
      type: String,
      minlength: 5,
      maxlength: 50,
      enum: ["admin", "manager"],
      required: [true, "role is required"],
    },
  },
  {  timestamps: true }
);

UserSchema.plugin(mongoosePaginate);
UserSchema.plugin(aggregatePaginate);

const UserModel = mongoose.model("user", UserSchema);

module.exports = {
  UserModel,
  UserSchema,
};
