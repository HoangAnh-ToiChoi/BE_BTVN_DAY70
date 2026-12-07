# Quy ước project BTVN Day 70 (API upload ảnh sản phẩm)

## Code
- CommonJS (`require` / `module.exports`), JavaScript thuần (trừ `prisma.config.ts`).
- Mỗi dòng một việc: không chain dài, không ternary lồng.
- Không hardcode: port, DB, key Cloudinary, folder lấy từ `process.env`; số giới hạn upload để ở `api/configs/upload.js`.
- Không tạo biến chỉ để chứa object/mảng rồi truyền đi, viết object trực tiếp tại chỗ dùng.
- Handler là `async function`, viết thẳng trong `routes/product.route.js` (không có controllers/services).
- Comment tiếng Việt, ngắn, chỉ khi cần giải thích vì sao.
- Không `console.log` ngoài dòng báo server chạy trong `server.js`.
- Không thêm route, field, middleware, thư viện ngoài `docs/spec.md`.

## Git
- Mỗi task một nhánh tách từ `dev`, commit rồi `git merge --no-ff` về `dev`.
- Commit tiếng Việt: `feat(api): ... (T1)`, `docs: ... (T5)`.
- Không commit `api/.env`. Không force push.
- Đo theo cột "Cách đo" trong `docs/spec.md`, ghi từng lần vào `docs/progress.md`.
