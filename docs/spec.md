# Spec BTVN Day 70 — API Upload Ảnh Sản Phẩm (Express + Multer + Cloudinary + Zod)

Nguồn: đề bài "Xây Dựng API Upload Ảnh Sản Phẩm - ExpressJS + Multer + Cloudinary + Zod".
Nguyên tắc số 1: **bám sát đề, không tự thêm tính năng, không bớt yêu cầu, không chế.**

## 0. Quyết định đã chốt với sếp

| Chủ đề | Chốt |
|---|---|
| Nơi lưu sản phẩm | MySQL + Prisma 7 (`@prisma/adapter-mariadb`), cấu hình DB lấy từ các bài trước, **tên DB `Day70`** (đã có sẵn trong `api/.env`) |
| `id` khi tạo | Response `POST /products` trả thêm `id` trong `data` (để client dùng cho `PATCH /products/:id`) |
| 3 middleware "đã có" (`uploadCloud.js`, `validate.js`, `handleMulterError.js`) | Không có sẵn trên máy → tự viết theo mẫu chuẩn buổi học, đúng tên file đề yêu cầu |
| Key Cloudinary | Sếp tự điền vào `api/.env`. Khi chưa có key: test hết phần validate / lỗi Multer / 404; upload thật chờ key |

## 1. Phong cách code (BẮT BUỘC)

- CommonJS (`require` / `module.exports`), JavaScript thuần, không TypeScript (trừ `prisma.config.ts` của Prisma).
- **Code như người viết**: mỗi dòng làm một việc. Không chain dài, không ternary lồng, không gộp nhiều việc trong 1 dòng.
- **Không hardcode** cấu hình: port, thông tin DB, key Cloudinary, folder Cloudinary lấy từ `process.env`; số giới hạn (5 file, 3MB, danh sách mimetype) để ở `api/configs/upload.js`.
- **Không tạo biến chỉ để chứa object/mảng rồi truyền đi**. Viết object trực tiếp tại chỗ dùng:
  - Đúng: `res.status(201).json({ message: "...", data: product })`
  - Sai: `const response = { message: "...", data: product }; res.json(response)`
  - Sai: `const productData = { name, price }; prisma.product.create({ data: productData })`
  - Ngoại lệ: hằng số cấu hình trong `configs/upload.js` (để không hardcode).
- Comment tiếng Việt, ngắn, chỉ khi cần giải thích *vì sao*.
- Không `console.log` ngoài dòng báo server chạy trong `server.js`.
- Không thêm route, field, middleware, thư viện ngoài danh sách dưới đây.

## 2. Cấu trúc thư mục cuối cùng

```
BE_BTVN_DAY70/
├── .gitignore
├── CLAUDE.md
├── README.md
├── docs/
│   ├── spec.md
│   └── progress.md
└── api/
    ├── .env                 (đã có, KHÔNG commit, KHÔNG in nội dung ra)
    ├── .env.example
    ├── package.json
    ├── prisma.config.ts
    ├── prisma/
    │   ├── schema.prisma
    │   └── migrations/...
    ├── configs/
    │   ├── db.js
    │   ├── cloudinary.js
    │   └── upload.js
    ├── libs/
    │   └── prisma.js
    ├── middlewares/
    │   ├── uploadCloud.js        (dựng nền, "đã có")
    │   ├── validate.js           (dựng nền, "đã có")
    │   └── handleMulterError.js  (dựng nền, "đã có")
    ├── validations/
    │   └── product.schema.js     (đề: cần tạo mới)
    ├── routes/
    │   └── product.route.js      (đề: cần tạo mới)
    └── server.js                 (đề: cập nhật để mount route mới)
```

Không có thư mục `controllers/`, `services/`: handler viết thẳng trong `product.route.js` đúng như đề mô tả ("handler").

## 3. Thư viện

`dependencies`: `express@^5`, `multer@^2`, `cloudinary@^1` (bản 1 vì `multer-storage-cloudinary@4` yêu cầu peer `cloudinary@^1`; dùng `require("cloudinary").v2`), `multer-storage-cloudinary@^4`, `zod@^4`, `dotenv`, `@prisma/client@^7`, `@prisma/adapter-mariadb@^7`.
`devDependencies`: `prisma@^7`.

Scripts `package.json`: `"dev": "node --watch server.js"`, `"start": "node server.js"`, `"postinstall": "prisma generate"`.

## 4. Danh sách task

Quy trình mỗi task: `git checkout dev` → `git checkout -b <nhánh>` → code → đo theo cột "Cách đo" → ghi 1 dòng vào `docs/progress.md` → commit → `git checkout dev && git merge --no-ff <nhánh>`. **Không push** (Opus kiểm tra xong mới push). Đo tối đa 3 lần/task; lần 3 vẫn fail thì dừng, ghi "Bị chặn" trong progress và báo lại.

Commit message tiếng Việt: `feat(api): ...`, `docs: ...`. Kết thúc commit bằng dòng `Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>`.

### T1 — Nền project (nhánh `feat/api-foundation`)

Làm:
1. `api/package.json` theo mục 3, `npm install`.
2. `api/.env.example`: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME=Day70`, `PORT=3000`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER=my-app/uploads` (giá trị trống trừ các giá trị mẫu vừa nêu).
3. `configs/db.js`: export `dbConfig` `{ host, port, user, password, database, allowPublicKeyRetrieval: true }` đọc từ `DB_*` (giống Day68).
4. `prisma.config.ts` (giống Day68: ghép URL mysql từ `dbConfig`, `schema: "prisma/schema.prisma"`, `migrations.path`).
5. `prisma/schema.prisma`: generator `prisma-client-js`, output `../generated/prisma/client`; datasource `mysql`; model:
   ```prisma
   model Product {
     id          Int     @id @default(autoincrement())
     name        String  @db.VarChar(100)
     price       Float
     stock       Int     @default(0)
     description String? @db.VarChar(500)
     imageUrl    String  @db.VarChar(500)

     @@map("products")
   }
   ```
   Không thêm cột nào khác (không createdAt/updatedAt).
6. `npx prisma migrate dev --name init` (tạo DB `Day70` + bảng).
7. `libs/prisma.js`: `PrismaClient` + `PrismaMariaDb(dbConfig)` (giống Day68), export `{ prisma }`.
8. `configs/cloudinary.js`: `require("cloudinary").v2`, `config({ cloud_name, api_key, api_secret })` từ env, export `cloudinary`.
9. `configs/upload.js`: export `MAX_GALLERY_FILES = 5`.
10. `middlewares/uploadCloud.js`: `CloudinaryStorage` (params `{ folder: process.env.CLOUDINARY_FOLDER }`) + `multer({ storage })`, export instance multer (để gọi `uploadCloud.single("image")`, `uploadCloud.array("images", MAX_GALLERY_FILES)`). Chưa có fileFilter/limits (để T4).
11. `middlewares/validate.js`: `validate(schema, source = "body")` trả middleware: `schema.safeParse(req[source])`; fail → `422 { errors: z.flattenError(result.error).fieldErrors }`; pass → nếu `source === "body"` thì gán `req.body = result.data` (Express 5 không cho gán `req.query`, nên query chỉ validate không gán); `next()`.
12. `middlewares/handleMulterError.js`: error middleware 4 tham số:
    - `err instanceof multer.MulterError` → `400 { message }`, message theo `err.code` (dùng `switch`): `LIMIT_FILE_SIZE` "File vượt quá dung lượng cho phép", `LIMIT_FILE_COUNT` "Vượt quá số file cho phép", `LIMIT_UNEXPECTED_FILE` "Sai tên field hoặc vượt quá số file cho phép", mặc định `err.message`.
    - Còn lại → `500 { message: "Lỗi server" }`.
13. `server.js`: `require("dotenv/config")`, `express()`, `app.use(express.json())`, **chưa mount route** (T3 làm), `app.use(handleMulterError)` đặt cuối, `listen(process.env.PORT)` + log 1 dòng.

Cách đo: `npm install` không lỗi · `npx prisma migrate dev` tạo bảng `products` trong DB `Day70` · `node server.js` chạy được, log port 3000.

### T2 — Zod schema (nhánh `feat/product-schema`)

File `validations/product.schema.js`, export `{ createProductSchema, updateProductSchema, deleteImageSchema }`.

`createProductSchema = z.object({...})`:
| Field | Rule | Message |
|---|---|---|
| `name` | `z.string({ error: "Tên sản phẩm là bắt buộc" }).min(2, ...).max(100, ...)` | min/max: "Tên sản phẩm phải từ 2 đến 100 ký tự" |
| `price` | `z.coerce.number({ error: "Giá phải là số" }).positive(...)` | "Giá phải lớn hơn 0" |
| `stock` | `z.coerce.number({ error: "Tồn kho phải là số" }).int(...).min(0, ...).default(0)` | int: "Tồn kho phải là số nguyên" · min: "Tồn kho phải lớn hơn hoặc bằng 0" |
| `description` | `z.string().max(500, ...).optional()` | "Mô tả tối đa 500 ký tự" |

(`.int()` thêm vì cột DB `stock` là Int; nếu không có, gửi 1.5 sẽ lỗi 500.)

`updateProductSchema`: **viết lại từng field** (KHÔNG dùng `createProductSchema.partial()` vì `stock` có `.default(0)` sẽ ghi đè tồn kho về 0 mỗi lần update). Cả 4 field như trên nhưng `.optional()`, `stock` không có default. Thêm `oldImageUrl: z.string().optional()` (bắt buộc phải khai báo, vì Zod bỏ key lạ → handler mất `oldImageUrl`). Cuối cùng `.refine(...)`: object sau parse phải có ít nhất 1 key có giá trị khác `undefined`, lỗi `{ error: "Cần gửi ít nhất 1 trường để cập nhật", path: ["body"] }` → response 422 `{ errors: { body: [...] } }`.

`deleteImageSchema = z.object({ publicId: z.string({ error: "publicId là bắt buộc" }).min(1, "publicId không được rỗng") })`.

Cách đo: script node tạm (không commit) `safeParse` các ca: thiếu name, name 1 ký tự, price "0", price "abc", stock bỏ trống → 0, stock "-1", description 501 ký tự, update `{}` → lỗi body, update `{ price: "200000" }` → price là number và KHÔNG có stock, query `{}` / `{ publicId: "" }` → lỗi.

### T3 — Route sản phẩm (nhánh `feat/product-routes`)

File `routes/product.route.js`: `express.Router()`, handler `async function` viết thẳng trong route, dùng `prisma` từ `libs/prisma.js`, `module.exports = router`.

**3.1 `POST /`** — `uploadCloud.single("image")` → `validate(createProductSchema)` → handler:
- Không có `req.file` → `400 { message: "Vui lòng upload ảnh sản phẩm" }`.
- `prisma.product.create({ data: { name: req.body.name, price: req.body.price, stock: req.body.stock, description: req.body.description, imageUrl: req.file.path } })`.
- `201 { message: "Tạo sản phẩm thành công", data: product }`.

**3.2 `POST /gallery`** — `uploadCloud.array("images", MAX_GALLERY_FILES)` → handler (không validate):
- `req.files` rỗng → `400 { message: "Vui lòng chọn ít nhất 1 ảnh" }`.
- `200 { message: \`Upload thành công ${req.files.length} ảnh\`, urls: req.files.map(...path) }`.

**3.3 `PATCH /:id`** — `uploadCloud.single("image")` → `validate(updateProductSchema)` → handler:
- `id = Number(req.params.id)`; không phải số nguyên → `404 { message: "Không tìm thấy sản phẩm" }`.
- `findUnique({ where: { id } })` không thấy → `404 { message: "Không tìm thấy sản phẩm" }`.
- `let imageUrl = req.body.oldImageUrl`; `if (req.file)` → `imageUrl = req.file.path`.
- `prisma.product.update({ where: { id }, data: { name, price, stock, description (lấy từ req.body), imageUrl } })` (field `undefined` thì Prisma giữ nguyên giá trị cũ).
- `200 { message: "Cập nhật thành công", data: product }`.

**3.4 `DELETE /image`** — `validate(deleteImageSchema, "query")` → handler:
- `const result = await cloudinary.uploader.destroy(req.query.publicId)`.
- `result.result !== "ok"` → `400 { message: "Không tìm thấy ảnh hoặc publicId không hợp lệ" }`.
- `200 { message: "Xoá ảnh thành công" }`.

`server.js`: thêm `app.use("/products", require("./routes/product.route"))` **trước** `app.use(handleMulterError)`.

Cách đo (curl, server chạy cổng 3000):
- `POST /products` form có name/price, không file → 400 "Vui lòng upload ảnh sản phẩm".
- `POST /products` form `name=A`, `price=0` → 422 có `errors.name` và `errors.price`.
- `POST /products/gallery` không file → 400 "Vui lòng chọn ít nhất 1 ảnh".
- `POST /products/gallery` 6 file field `images` → 400 (Multer, LIMIT_UNEXPECTED_FILE).
- `POST /products` file gửi field `avatar` → 400 "Sai tên field...".
- `PATCH /products/999999` `price=100` → 404. `PATCH /products/abc` → 404. `PATCH /products/1` body rỗng → 422 `errors.body`.
- PATCH sản phẩm có thật (tạo tạm bằng `prisma` trong script, xoá sau khi đo) với `price=200000&oldImageUrl=https://x/old.jpg` không file → 200, imageUrl = oldImageUrl, stock giữ nguyên.
- `DELETE /products/image` không query → 422 `errors.publicId`.
- Nếu `.env` đã có key Cloudinary: thêm ca upload thật (201, 200 gallery, PATCH có file, DELETE ok / not found). Chưa có key thì ghi rõ "chờ key".

### T4 — Nâng cao: fileFilter + giới hạn 3MB (nhánh `feat/upload-limits`)

- `configs/upload.js` thêm `MAX_FILE_SIZE = 3 * 1024 * 1024`, `ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"]`.
- `uploadCloud.js`: `multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE } })`. `fileFilter` là `function`: mimetype có trong `ALLOWED_MIME_TYPES` → `cb(null, true)`; không có → tạo `new Error("Chỉ chấp nhận ảnh jpeg, png, webp")`, gán `error.code = "INVALID_FILE_TYPE"`, `cb(error)`.
- `handleMulterError.js`: thêm nhánh `err.code === "INVALID_FILE_TYPE"` → `400 { message: err.message }` (trước nhánh 500). `LIMIT_FILE_SIZE` đổi message thành "File vượt quá dung lượng cho phép (tối đa 3MB)".

Cách đo: gửi file `.txt` (text/plain) vào `POST /products` → 400 "Chỉ chấp nhận ảnh jpeg, png, webp", server không crash. Có key: ảnh png > 3MB → 400 LIMIT_FILE_SIZE.

### T5 — Tài liệu (nhánh `docs/readme`)

- `README.md` gốc: mô tả ngắn, cách chạy (`cd api`, `cp .env.example .env`, điền key, `npm install`, `npx prisma migrate deploy`, `npm run dev`), bảng 4 API (method, path, field, status), bảng status code, kết quả đo.
- `CLAUDE.md`: quy ước ngắn của project (mục 1 spec này + luồng git).
- `docs/progress.md` đã đủ dòng T1–T4.

## 5. Status code (đề mục 6)

201 tạo mới · 200 thao tác khác thành công · 422 Zod fail · 400 lỗi upload/nghiệp vụ · 404 không thấy resource · 500 lỗi không xác định.
