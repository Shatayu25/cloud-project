import { model, Schema } from "mongoose";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}$",
      required: true,
      unique: true,
    },
    password: {
      type: String,
      minLength: 4,
      required: true,
    },
    rootDirId: {
      type: Schema.Types.ObjectId,
      ref: "Directory",
    },
  },
  // equivalent to additionalProperties: false
  {
    strict: "throw",
  },
);

const User = model("User", userSchema);

export default User;
