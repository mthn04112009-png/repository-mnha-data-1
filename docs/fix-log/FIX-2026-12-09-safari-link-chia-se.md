# FIX 2026-12-09 — Link chia sẻ file (/f) không xem được trên Safari

Chưa tái hiện trực tiếp trên Safari (môi trường không có WebKit) → sửa các điểm WebKit hay lỗi trên đường xem file công khai.

- `controllers/files.controller.js` (publicPageAt): CSP thêm `object-src blob:`, `child-src blob:`, `worker-src 'self' blob:` (Safari tải PDF/blob qua object-src, `default-src 'none'` từng chặn); viewport thêm `viewport-fit=cover`.
- `public/js/mnhaFiles.js`: iv giải mã dùng `slice()` (bản sao, tránh view có byteOffset trên WebKit); tải phần mã hoá thử lại tối đa 3 lần + `cache:'no-store'` (Safari hay báo "Load failed" thoáng qua); blob luôn có MIME đúng (PDF/ảnh) theo đuôi file; `save()` giữ blob URL 60 giây, có đường lùi `window.open` khi thiếu `download`.
- `public/js/filePublic.js`: blob PDF gán `application/pdf`; trên Safari/iOS thêm nút "Mở PDF toàn màn hình" (khung PDF nhúng hay trắng / chỉ hiện trang 1).
- Không đụng phần đo giây chạy / lịch sử chạy.
- Test: `files-client-gh`, `files-controller`, `files-store`, `files-client` đều OK; `node --check` các file đã sửa OK.
