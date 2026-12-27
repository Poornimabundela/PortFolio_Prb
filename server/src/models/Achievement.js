import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    date: { type: Date, required: true },
    certificateUrl: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("Achievement", achievementSchema);
