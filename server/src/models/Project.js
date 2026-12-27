import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    techStack: { type: [String], default: [], validate: [(items) => items.length <= 20, "At most 20 technologies are allowed"] },
    imageId: { type: mongoose.Schema.Types.ObjectId, default: null },
    imageUrl: { type: String, trim: true, default: "" },
    demoVideoUrl: { type: String, trim: true, default: "" },
    githubUrl: { type: String, trim: true, default: "" },
    liveUrl: { type: String, trim: true, default: "" },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("Project", projectSchema);
