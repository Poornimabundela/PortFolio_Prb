import { v2 as cloudinary } from "cloudinary";
import { HttpError } from "../middleware/errors.js";

function configuredCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new HttpError(503, "Cloudinary uploads are not configured. Add Cloudinary credentials to the server environment.");
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
  return cloudinary;
}

export async function uploadCloudinaryVideo(buffer) {
  const client = configuredCloudinary();
  return new Promise((resolve, reject) => {
    const upload = client.uploader.upload_stream(
      { folder: "portfolio", resource_type: "video", allowed_formats: ["mp4", "webm"] },
      (error, result) => {
        if (error) return reject(error);
        if (!result?.secure_url || !result.public_id) {
          return reject(new Error("Cloudinary did not return the uploaded video details"));
        }
        resolve({ videoUrl: result.secure_url, cloudinaryPublicId: result.public_id });
      },
    );
    upload.end(buffer);
  });
}

export async function deleteCloudinaryVideo(publicId) {
  const client = configuredCloudinary();
  const result = await client.uploader.destroy(publicId, { resource_type: "video", invalidate: true });
  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error(`Cloudinary could not remove the video (status: ${result.result || "unknown"})`);
  }
}
