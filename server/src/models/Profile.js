import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "portfolio" },
    profileImageId: { type: mongoose.Schema.Types.ObjectId, default: null },
    profileImageUrl: { type: String, trim: true, default: "" },
    aboutImageId: { type: mongoose.Schema.Types.ObjectId, default: null },
    aboutImageUrl: { type: String, trim: true, default: "" },
    resumeFileId: { type: mongoose.Schema.Types.ObjectId, default: null },
    resumeFileName: { type: String, trim: true, default: "" },
    resumeUploadedAt: { type: Date, default: null },
    themeSongFileId: { type: mongoose.Schema.Types.ObjectId, default: null },
    themeSongFileName: { type: String, trim: true, default: "" },
    themeSongUploadedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export default mongoose.model("Profile", profileSchema);
