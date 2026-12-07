# FIX-2026-12-07 — Word: chân trang "repository-mnha" khi in / lưu PDF

- Xem Word + "Tải PDF" (`docxView`): chữ chân trang "repository-mnha" tăng 9px → 11px, màu đậm hơn (#64748b) cho dễ thấy; vẫn lặp ở mọi trang, không đè chân trang của file Word.
- Trình soạn Word (`public/css/word.css`, @media print): thêm chân trang "repository-mnha" ở mọi trang khi Ctrl+P / nút In.
- Trang công khai module Word (`controllers/word.controller.js`, `publicDocument`): thêm chân trang khi in.
- File .docx tải về vẫn KHÔNG bị chèn chân trang.

## File đụng tới
`scripts/docxView.template.js`, `public/js/docxView.js` (sinh lại), `public/css/word.css`, `controllers/word.controller.js`
