# FIX 2026-12-11 — Chạy được MỌI code C++ trong tài liệu PTTKTK bằng trình thông dịch trình duyệt (cppJs.js)

Chép nguyên văn 36 chương trình trong PDF "Tài liệu PTTKTK - TICHPX" vào `test/cpp-pdf/` (47 lần chạy kể cả ví dụ phụ), lấy kết quả chuẩn bằng g++ thật (`.out`), chạy qua `public/js/cppJs.js` và sửa mọi chỗ khác g++. Trước khi sửa: 37/47 đạt. Sau khi sửa: 47/47. Cách chạy cũ (cin/scanf/freopen, đường nhanh, báo lỗi kiểu g++) giữ nguyên — `cpp-js`, `cpp-fast`, `cpp-errors`, `cpp-wasm` vẫn đạt.

## Đã bổ sung trong `public/js/cppJs.js`
- **`goto` + nhãn** (`B1: ...`, `D: if (...) { goto D; }`): nhãn tìm trong khối chứa nó rồi nhảy tới, `goto` thoát được ra khỏi if/while/for/switch lồng nhau. Vòng lặp/`switch` chuyển tiếp tín hiệu `goto`; đường nhanh tự rơi về đường chậm vì không biên dịch `goto`.
- **Toán tử dạng chữ**: `not and or xor bitand bitor compl not_eq and_eq or_eq xor_eq` (bộ tách từ đổi thành toán tử thường).
- **Ép kiểu dạng hàm**: `char(x)`, `int(x)`, `double(x)`, `long(x)`, `unsigned(x)`…
- **`a ? b : c = d`** phân tích đúng như C++ (nhánh sai là assignment-expression): `(cond) ? A = C : B = C;`.
- **Kiểu tĩnh để chia số thực**: `A.x / 2` với `pair<double,double>` / struct có trường `double` / `v[i].first` / `mang[i]`… nay chia thực (trước đây các trường này lưu số nguyên trần nên bị chia nguyên). Hàm mới `staticTy`, `nodeIsFloat`; binding mảng nhớ kiểu phần tử (`ety`, `nd`). `cout << A.y` (double = 0) với `fixed << setprecision(4)` in `0.0000`.
- **typedef giữ đối số template**: `typedef pair<double,double> Diem;` → `Diem` vẫn là `pair<double,double>` (trước đây mất `<double,double>`); `pii/pll/vi/vll` cũng vậy.
- **Tham số truyền theo giá trị được sao chép** (`pair`, struct, vector): hàm sửa `A.x -= B.x` không còn làm đổi biến ở nơi gọi.
- **`fill(...)` ép về kiểu phần tử** (`fill(C[0]+1, C[0]+M+1, 1e-9)` trên mảng `int` → 0).
- **`vector::rbegin/rend/crbegin/crend`** + `partial_sum(first, last, out, op)` (toán tử tuỳ chọn, đầu ra là iterator ngược): `partial_sum(a.rbegin(), a.rend(), R.rbegin(), myfunc)`.
- **Khoá `map` dạng `{x,y}`** trùng với `pair(x,y)` (`M[{x,y}]`, `map<pii,int> M = {{{0,0},0}}`).
- **Con trỏ `char*` vào mảng char** (`char x[N], *q = x; *q++ = c; *p++; p[i]; cout << p`): kiểu mới `__cp` (trỏ "sống" vào biến chuỗi, hỗ trợ `*p`, `*p = c`, `p++`, `p + n`, `p - q`, `p[i]`, in `%s`/`cout`). Khai báo nhiều biến `char x[100], *q = x, *p;` giờ giữ đúng số dấu `*` của từng biến (trước đây các biến sau mất dấu `*`).
- `p[i]` cho con trỏ/iterator vào mảng (`itStep` + `itDeref`).

## Ví dụ mới (từ zip repository-mnha-with-ptttk) — `examples/ptttk/`
Giữ nguyên 9 ví dụ đã làm sạch + README, viết lại `run_all.js`:
- 3 backend: `gpp` (g++ thật), `js` (cppJs.js — đúng cái chạy trên web), `server` (CppSession); mặc định chạy gpp + js và **so kết quả với nhau**.
- Biên dịch g++ một lần/chương trình (đệm theo hash trong thư mục tạm), chạy song song theo số nhân CPU, đưa input thẳng vào stdin (bản cũ dò trạng thái mỗi 30 ms). Chạy lại sau lần đầu: ~0,1 s cho 9 ví dụ.
- `--dir=test/cpp-pdf` chạy bộ 36 chương trình nguyên văn PDF; `--update` ghi lại `.out`; `--show` in output.

## File đụng tới
`public/js/cppJs.js`; mới: `test/cpp-pdf.js`, `test/cpp-pdf/*` (cpp, in, out); `examples/ptttk/*` (run_all.js viết lại, README cập nhật, thêm `.out`).

## Kiểm tra
- `node test/cpp-pdf.js` → 47 đạt (so với g++); `node test/cpp-pdf.js --regen` sinh lại `.out` bằng g++.
- `node examples/ptttk/run_all.js` (+ `--dir=test/cpp-pdf`); `node test/cpp-js.js`, `cpp-fast.js`, `cpp-errors.js`, `cpp-wasm.js` đạt; `node --check public/js/cppJs.js` OK.
- Ghi chú: trong PDF, chương trình `myFunc` thiếu `;` và "trinh thám" chỉ có mô tả (không có code) nên ví dụ `11-do-phuc-tap-de-quy` đã thêm `;` và `main` gọi thử; phần "lập lịch" bị PDF dính dòng nên được xuống dòng lại.
