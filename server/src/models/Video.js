import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    projectUrl: { type: String, trim: true, default: "", maxlength: 2048 },
    thumbnailId: { type: mongoose.Schema.Types.ObjectId, default: null },
    source: { type: String, required: true, enum: ["youtube", "upload"] },
    videoUrl: { type: String, required: true, trim: true, maxlength: 2048 },
    cloudinaryPublicId: { type: String, trim: true, default: "" },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("Video", videoSchema);
