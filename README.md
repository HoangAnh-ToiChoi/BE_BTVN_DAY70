# BE BTVN Day 70 - API upload ảnh sản phẩm

API Express 5 upload ảnh sản phẩm lên Cloudinary bằng Multer, validate bằng Zod, lưu sản phẩm vào MySQL qua Prisma 7. Spec chi tiết ở `docs/spec.md`.

## Cách chạy

```bash
cd api
cp .env.example .env     # rồi điền thông tin DB và key Cloudinary
npm install
npx prisma migrate deploy
npm run dev
```

## API

Base path: `/products`

| Method | Path | Field | Status |
|---|---|---|---|
| POST | `/products` | form-data: `name`, `price`, `stock` (tuỳ chọn), `description` (tuỳ chọn), file `image` | 201, 400, 422 |
| POST | `/products/gallery` | form-data: file `images` (tối đa 5) | 200, 400 |
| PATCH | `/products/:id` | form-data: `name`, `price`, `stock`, `description`, `oldImageUrl` (đều tuỳ chọn, cần ít nhất 1), file `image` (tuỳ chọn) | 200, 400, 404, 422 |
| DELETE | `/products/image` | query: `publicId` | 200, 400, 422 |

Ảnh chỉ nhận jpeg, png, webp, tối đa 3MB mỗi file.

## Status code

| Code | Ý nghĩa |
|---|---|
| 201 | Tạo mới thành công |
| 200 | Thao tác khác thành công |
| 422 | Dữ liệu không qua Zod |
| 400 | Lỗi upload hoặc nghiệp vụ |
| 404 | Không thấy resource |
| 500 | Lỗi không xác định |

## Kết quả đo

Chi tiết từng lần đo ở `docs/progress.md`. Tóm tắt:

- T1 nền project: đạt (migrate tạo bảng `products` trong DB `Day70`, server chạy cổng 3000).
- T2 Zod schema: đạt (11 ca safeParse).
- T3 route: đạt ở lần đo 2 với các ca validate, lỗi Multer, 404. Các ca upload thật lên Cloudinary chờ key.
- T4 fileFilter và giới hạn 3MB: đạt (file .txt và png 4MB đều trả 400, server không crash).
