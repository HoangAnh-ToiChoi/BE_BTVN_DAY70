const multer = require("multer");

function handleMulterError(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(400).json({ message: "File vượt quá dung lượng cho phép (tối đa 3MB)" });
      case "LIMIT_FILE_COUNT":
        return res.status(400).json({ message: "Vượt quá số file cho phép" });
      case "LIMIT_UNEXPECTED_FILE":
        return res.status(400).json({ message: "Sai tên field hoặc vượt quá số file cho phép" });
      default:
        return res.status(400).json({ message: err.message });
    }
  }

  if (err.code === "INVALID_FILE_TYPE") {
    return res.status(400).json({ message: err.message });
  }

  return res.status(500).json({ message: "Lỗi server" });
}

module.exports = handleMulterError;
