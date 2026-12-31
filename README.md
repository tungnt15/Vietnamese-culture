# Nếp Việt

Ứng dụng web (mobile-first) về văn hóa và nghi lễ Việt Nam.

- **Lịch vạn niên** kiểu lịch bloc xé từng tờ: âm lịch, Can Chi, tiết khí, giờ hoàng đạo; lịch tháng dạng bottom sheet.
- **Cẩm nang 13 dịp lễ Tết** theo ba miền, kèm checklist sắm lễ.
- **18 bài văn khấn** tự điền thông tin tín chủ, có chế độ hành lễ.
- **Khám phá văn hóa và Đố vui:** 11 bài viết, 61 câu hỏi.
- **Xin chữ và Gieo quẻ:** 30 chữ, 50 quẻ, mỗi ngày 1 lượt; tạo ảnh chia sẻ 9:16 hoặc 1:1.
- **Hộp thời gian:** viết thẻ tâm nguyện, niêm phong và hẹn ngày mở (8 phôi thiệp vẽ SVG).

## Chạy thử

Không cần build. Mở `index.html` trong trình duyệt, hoặc chạy một máy chủ tĩnh:

```bash
npx serve .
```

## Cài lên điện thoại (web app)

App là một PWA: có manifest, biểu tượng và service worker nên cài được lên màn hình chính và mở được khi không có mạng.
Cần chạy trên https, ví dụ GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).

- **iPhone (Safari):** mở trang → nút Chia sẻ → *Thêm vào MH chính*.
- **Android (Chrome):** mở trang → menu ⋮ → *Cài đặt ứng dụng* (hoặc *Thêm vào màn hình chính*).

Khi sửa mã, tăng `VERSION` trong `sw.js` để điện thoại tải bản mới.

## Cấu trúc

| Tệp | Nội dung |
|---|---|
| `index.html` | Giao diện và toàn bộ CSS |
| `app.js` | Định tuyến, các màn hình, trình tạo ảnh chia sẻ |
| `lunar.js` | Thuật toán âm lịch (Hồ Ngọc Đức, UTC+7) |
| `data.js` | Dịp lễ, văn khấn, thuật ngữ, checklist |
| `explore.js` | Bài viết khám phá và câu đố |
| `fortune.js` | Kho chữ thư pháp và quẻ thông điệp |
| `cards.js` | Phôi thiệp và khung ảnh chia sẻ (SVG) |
| `art.js` | Họa tiết giấy cắt (mây, đèn lồng, hoa) |
| `img/` | Ảnh minh họa các dịp lễ |
| `manifest.webmanifest`, `sw.js`, `icons/` | Cài đặt như ứng dụng và chạy offline |

Dữ liệu người dùng lưu trong `localStorage` của trình duyệt (tiền tố `nepviet:`).
Nội dung văn hóa cần được chuyên gia duyệt trước khi phát hành.
