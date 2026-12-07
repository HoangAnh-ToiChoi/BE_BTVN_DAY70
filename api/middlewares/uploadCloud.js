const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const { cloudinary } = require("../configs/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: { folder: process.env.CLOUDINARY_FOLDER },
});

const uploadCloud = multer({ storage: storage });

module.exports = uploadCloud;
