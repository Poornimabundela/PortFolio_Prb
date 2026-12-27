import mongoose from "mongoose";

const hobbySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    imageId: { type: mongoose.Schema.Types.ObjectId, default: null },
    imageUrl: { type: String, trim: true, default: "" },
    linkUrl: { type: String, trim: true, default: "" },
    sourceName: { type: String, trim: true, default: "", maxlength: 120 },
    sourceUrl: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("Hobby", hobbySchema);
