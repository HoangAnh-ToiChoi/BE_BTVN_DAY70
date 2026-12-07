const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const { cloudinary } = require("../configs/cloudinary");
const { MAX_FILE_SIZE, ALLOWED_MIME_TYPES } = require("../configs/upload");

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: { folder: process.env.CLOUDINARY_FOLDER },
});

function fileFilter(req, file, cb) {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(null, true);
  }

  const error = new Error("Chỉ chấp nhận ảnh jpeg, png, webp");
  error.code = "INVALID_FILE_TYPE";
  return cb(error);
}

const uploadCloud = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

module.exports = uploadCloud;
