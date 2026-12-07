const z = require("zod");

const createProductSchema = z.object({
  name: z
    .string({ error: "Tên sản phẩm là bắt buộc" })
    .min(2, "Tên sản phẩm phải từ 2 đến 100 ký tự")
    .max(100, "Tên sản phẩm phải từ 2 đến 100 ký tự"),
  price: z.coerce
    .number({ error: "Giá phải là số" })
    .positive("Giá phải lớn hơn 0"),
  stock: z.coerce
    .number({ error: "Tồn kho phải là số" })
    .int("Tồn kho phải là số nguyên")
    .min(0, "Tồn kho phải lớn hơn hoặc bằng 0")
    .default(0),
  description: z.string().max(500, "Mô tả tối đa 500 ký tự").optional(),
});

// Viết lại từng field, không dùng .partial() vì stock có default(0) sẽ ghi đè tồn kho về 0
const updateProductSchema = z
  .object({
    name: z
      .string({ error: "Tên sản phẩm là bắt buộc" })
      .min(2, "Tên sản phẩm phải từ 2 đến 100 ký tự")
      .max(100, "Tên sản phẩm phải từ 2 đến 100 ký tự")
      .optional(),
    price: z.coerce
      .number({ error: "Giá phải là số" })
      .positive("Giá phải lớn hơn 0")
      .optional(),
    stock: z.coerce
      .number({ error: "Tồn kho phải là số" })
      .int("Tồn kho phải là số nguyên")
      .min(0, "Tồn kho phải lớn hơn hoặc bằng 0")
      .optional(),
    description: z.string().max(500, "Mô tả tối đa 500 ký tự").optional(),
    // Phải khai báo, nếu không Zod bỏ key lạ và handler mất oldImageUrl
    oldImageUrl: z.string().optional(),
  })
  .refine(
    function (data) {
      return Object.values(data).some(function (value) {
        return value !== undefined;
      });
    },
    { error: "Cần gửi ít nhất 1 trường để cập nhật", path: ["body"] }
  );

const deleteImageSchema = z.object({
  publicId: z
    .string({ error: "publicId là bắt buộc" })
    .min(1, "publicId không được rỗng"),
});

module.exports = { createProductSchema, updateProductSchema, deleteImageSchema };
