# Nhật ký tiến độ BTVN Day 70

Mỗi task đo tối đa 3 lần. Ghi 1 dòng sau mỗi lần đo.

| Task | Lần | Kết quả | Ghi chú |
|---|---|---|---|
| T1 | 1 | Đạt | npm install không lỗi; migrate dev tạo bảng products trong DB Day70 (migration init); node server.js log "Server chạy ở cổng 3000", route lạ trả 404; prisma đọc bảng products OK (count 0) |
| T2 | 1 | Đạt | Script safeParse 11 ca đúng kỳ vọng: thiếu name, name 1 ký tự, price "0", price "abc", stock bỏ trống → 0, stock "-1", description 501 ký tự, update {} → lỗi body, update {price:"200000"} → {price:200000} không có stock, query {} và publicId "" → lỗi |

## Bị chặn

(chưa có)
