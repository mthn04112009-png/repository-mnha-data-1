# Nút "Hướng dẫn code" — gợi ý code khi gõ (2026-12-26)

- Mặc định TẮT (không nhớ giữa các lần mở). Áp dụng: Java, C++, Python, SQL, HTML/CSS/JS, R. KHÔNG áp dụng emu8086.
- Nút nằm trên thanh "Ứng dụng code & kết quả chạy"; HTML và R nằm trên thanh công cụ. Code chỉ xem (online) không có nút.
- Gõ chữ hoặc `.` (`->`, `::`) là hiện; Ctrl+Space mở tay; ↑↓ chọn, Enter/Tab chèn, Esc đóng.
- Đây là bộ đoán kiểu viết bằng JS, không phải language server: kiểu phức tạp (generic lồng, lambda, stream) có thể không đoán được, khi đó gợi ý theo từ trong file. SQL chỉ biết cột của bảng có CREATE TABLE trong file hoặc file .sql cùng thư mục.

File: public/js/codeHint.js, public/js/codeHintData.js (mới; thiếu hàm thư viện thì thêm ở đây), public/js/{codeEditor,htmlEditor,rStudio}.js,
views/code/{editor,html-editor,rstudio}.pug, public/css/code.css, controllers/code.controller.js (`/code/:lang/siblings?hint=1`), test/code-hint.js (mới).

Kiểm tra: `node test/run.js code-hint`; chạy thử trong Chromium (Java, C++, Python, SQL, HTML, R). `cloudflare-usage.js` lỗi sẵn từ trước, không liên quan.
