# Nhật ký tiến độ BTVN Day 70

Mỗi task đo tối đa 3 lần. Ghi 1 dòng sau mỗi lần đo.

| Task | Lần | Kết quả | Ghi chú |
|---|---|---|---|
| T1 | 1 | Đạt | npm install không lỗi; migrate dev tạo bảng products trong DB Day70 (migration init); node server.js log "Server chạy ở cổng 3000", route lạ trả 404; prisma đọc bảng products OK (count 0) |
| T2 | 1 | Đạt | Script safeParse 11 ca đúng kỳ vọng: thiếu name, name 1 ký tự, price "0", price "abc", stock bỏ trống → 0, stock "-1", description 501 ký tự, update {} → lỗi body, update {price:"200000"} → {price:200000} không có stock, query {} và publicId "" → lỗi |
| T3 | 1 | Chưa đạt | 9/11 ca đúng. Lỗi: PATCH /products/1 không body → 422 nhưng errors rỗng {} (thiếu errors.body) vì req.body undefined khi không có content-type; PATCH dùng curl -d (urlencoded) cũng 422 vì server chỉ có express.json |
| T3 | 2 | Đạt | Sửa validate.js: safeParse(req[source] || {}). Đủ ca: POST không file 400 "Vui lòng upload ảnh sản phẩm"; name=A price=0 422 có errors.name + errors.price; gallery không file 400; gallery 6 file 400 "Sai tên field hoặc vượt quá số file cho phép"; field avatar 400 cùng message; PATCH 999999 và abc 404; PATCH 1 body rỗng 422 errors.body; PATCH sản phẩm thật (price=200000, oldImageUrl, multipart, không file) 200, imageUrl=oldImageUrl, stock giữ 7; DELETE không query 422 errors.publicId. Upload thật (POST 201, gallery 200, PATCH có file, DELETE ok/not found): chờ key Cloudinary (.env đang trống) |
| T4 | 1 | Đạt | File .txt (text/plain) vào POST /products → 400 "Chỉ chấp nhận ảnh jpeg, png, webp", server không crash (request sau vẫn trả 400 gallery); file png 4MB → 400 "File vượt quá dung lượng cho phép (tối đa 3MB)" (LIMIT_FILE_SIZE, đo được dù chưa có key vì Multer chặn trước khi upload xong) |
| T5 | 1 | Đạt | Đã có README.md (mô tả, cách chạy, bảng 4 API, bảng status code, kết quả đo) và CLAUDE.md; progress.md có đủ dòng T1-T4 |
| Review | 1 | Đạt | Opus đo lại độc lập 18 ca (cổng 3070 vì 3000 đang bận): POST/gallery/PATCH/DELETE đúng status + body như đề; PATCH sản phẩm thật trong DB (multipart và JSON) 200, giữ ảnh cũ, field không gửi giữ nguyên. Sửa: message 3MB lấy từ MAX_FILE_SIZE, tách dòng adapter trong libs/prisma.js. Upload thật chờ key Cloudinary (không key → 500 "Lỗi server") |

## Bị chặn

(chưa có)
