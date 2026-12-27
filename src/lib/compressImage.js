export async function compressImage(file) {
  if (typeof createImageBitmap !== "function") return file;

  const bitmap = await createImageBitmap(file);
  try {
    const maxDimension = 1800;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image compression is unavailable in this browser.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const compressedBlob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.82);
    });
    if (!compressedBlob) throw new Error("The selected image could not be compressed.");
    const compressedFile = new File(
      [compressedBlob],
      file.name.replace(/\.[^.]+$/, ".webp"),
      { type: "image/webp", lastModified: file.lastModified },
    );
    return compressedFile.size < file.size ? compressedFile : file;
  } finally {
    bitmap.close();
  }
}
