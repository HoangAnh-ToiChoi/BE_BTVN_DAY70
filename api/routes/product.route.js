const express = require("express");
const { prisma } = require("../libs/prisma");
const { cloudinary } = require("../configs/cloudinary");
const { MAX_GALLERY_FILES } = require("../configs/upload");
const uploadCloud = require("../middlewares/uploadCloud");
const validate = require("../middlewares/validate");
const {
  createProductSchema,
  updateProductSchema,
  deleteImageSchema,
} = require("../validations/product.schema");

const router = express.Router();

router.post(
  "/",
  uploadCloud.single("image"),
  validate(createProductSchema),
  async function (req, res) {
    if (!req.file) {
      return res.status(400).json({ message: "Vui lòng upload ảnh sản phẩm" });
    }

    const product = await prisma.product.create({
      data: {
        name: req.body.name,
        price: req.body.price,
        stock: req.body.stock,
        description: req.body.description,
        imageUrl: req.file.path,
      },
    });

    return res.status(201).json({ message: "Tạo sản phẩm thành công", data: product });
  }
);

router.post(
  "/gallery",
  uploadCloud.array("images", MAX_GALLERY_FILES),
  async function (req, res) {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Vui lòng chọn ít nhất 1 ảnh" });
    }

    return res.status(200).json({
      message: `Upload thành công ${req.files.length} ảnh`,
      urls: req.files.map(function (file) {
        return file.path;
      }),
    });
  }
);

router.delete(
  "/image",
  validate(deleteImageSchema, "query"),
  async function (req, res) {
    const result = await cloudinary.uploader.destroy(req.query.publicId);

    if (result.result !== "ok") {
      return res
        .status(400)
        .json({ message: "Không tìm thấy ảnh hoặc publicId không hợp lệ" });
    }

    return res.status(200).json({ message: "Xoá ảnh thành công" });
  }
);

router.patch(
  "/:id",
  uploadCloud.single("image"),
  validate(updateProductSchema),
  async function (req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const found = await prisma.product.findUnique({ where: { id: id } });

    if (!found) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    let imageUrl = req.body.oldImageUrl;

    if (req.file) {
      imageUrl = req.file.path;
    }

    const product = await prisma.product.update({
      where: { id: id },
      data: {
        name: req.body.name,
        price: req.body.price,
        stock: req.body.stock,
        description: req.body.description,
        imageUrl: imageUrl,
      },
    });

    return res.status(200).json({ message: "Cập nhật thành công", data: product });
  }
);

module.exports = router;
