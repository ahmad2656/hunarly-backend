const multer = require("multer");
const ApiError = require("../utils/ApiError");

const MB = 1024 * 1024;

const createUploader = ({ field, maxSizeMB, allowedTypes, typeMessage }) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeMB * MB },
    fileFilter: (req, file, cb) => {
      if (allowedTypes.includes(file.mimetype)) return cb(null, true);
      cb(ApiError(400, typeMessage));
    },
  }).single(field);

const resumeUpload = createUploader({
  field: "resume",
  maxSizeMB: 2,
  allowedTypes: ["application/pdf"],
  typeMessage: "Resume must be a PDF file",
});

const logoUpload = createUploader({
  field: "logo",
  maxSizeMB: 1,
  allowedTypes: ["image/jpeg", "image/png", "image/webp"],
  typeMessage: "Logo must be a JPG, PNG or WEBP image",
});

module.exports = { resumeUpload, logoUpload };
