const cloudinary = require("../config/cloudinary");

// Streams an in-memory buffer to Cloudinary and resolves with the result.
const uploadBuffer = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    stream.end(buffer);
  });

// Deleting the old file must never fail the main request.
const deleteFile = async (publicId, resourceType) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  } catch (error) {
    console.error("Cloudinary delete failed:", error.message);
  }
};

module.exports = { uploadBuffer, deleteFile };
