# Ví dụ C++ từ tài liệu Phân tích và Thiết kế Thuật toán (PTTKTK - TICHPX)

Các code đã được làm sạch, sửa lỗi nhỏ (thêm `int main`, sửa công thức khoảng cách, thêm hướng 8 điểm cho hill-climbing) và chạy thử thành công bằng **cppRunner** (g++) của repo MNHA.

## Danh sách

| File | Mô tả | Input mẫu | Output kỳ vọng |
|------|--------|-----------|----------------|
| 01_euclid.cpp | UCLN Euclid (trừ liên tiếp) | 27 72 | 9 |
| 02_counting_sort.cpp | Sắp xếp ký tự bằng counting sort | dngtvt | dgnttv |
| 03_binary_search_point.cpp | Điểm trên đoạn AB gần M nhất (chia đôi) | (cần 6 số) | tọa độ |
| 04_sieve.cpp | Sàng Eratosthenes | 30 | 2 3 5 7 ... 29 |
| 05_knapsack_bruteforce.cpp | Cái túi 0-1 brute-force (sinh nhị phân) | 4 40 + 4 số | 36 |
| 06_binary_strings.cpp | Sinh tất cả xâu nhị phân độ dài n | 3 | 000..111 |
| 07_robot_paint.cpp | Robot lăn sơn (difference array + prefix) | n m k + các đoạn | 31 |
| 08_trapped_water.cpp | Lượng nước đọng giữa các cọc | 7 + chiều cao | 9 |
| 09_fermat_point.cpp | Điểm Fermat (hill climbing) | 3 điểm | ~0 5 |

## Cách chạy trong repo

```bash
node examples/ptttk/run_all.js                 # tất cả: g++ thật + trình thông dịch JS (cppJs.js), so khớp nhau
node examples/ptttk/run_all.js 01_euclid       # một bài
node examples/ptttk/run_all.js --js            # chỉ trình thông dịch JS (không cần g++)
node examples/ptttk/run_all.js --server        # thêm runner máy chủ (CppSession)
node examples/ptttk/run_all.js --dir=test/cpp-pdf   # bộ 36 chương trình nguyên văn từ PDF (47 ca)
node examples/ptttk/run_all.js --update        # ghi lại <tên>.out từ g++
```

g++ chỉ biên dịch một lần cho mỗi chương trình (đệm theo nội dung), các chương trình chạy song song.
Mỗi `<tên>.out` là kết quả chuẩn của g++ (dùng khi máy không có g++).

## Cách chạy trên giao diện MNHA

1. Vào `/code/cpp` (sau khi đăng nhập).
2. Tạo project / file mới, dán nội dung file `.cpp`.
3. Dán input vào ô nhập dữ liệu (hoặc tạo file `input.txt` cùng thư mục và dùng `freopen("input.txt","r",stdin);`).
4. Bấm **Chạy** → xem console + thời gian chạy.

Runner backend dùng `g++ -std=c++17`, hỗ trợ `#include <bits/stdc++.h>`, `freopen`, và giới hạn tài nguyên (RAM ~512MB ảo).

## Ghi chú từ tài liệu gốc

- Nhiều code gốc dùng `main()` không có kiểu trả về, `goto`, hoặc thiếu `return 0` — đã chuẩn hóa.
- Code Fermat gốc có lỗi tính khoảng cách (`A.x = B.x` thay vì trừ) và chỉ 4 hướng; phiên bản này đã sửa.
- Bài robot sơn và lượng nước dùng kỹ thuật prefix / difference array để tối ưu O(n) thay vì mô phỏng trực tiếp.

Tài liệu gốc: `Tài liệu PTTKTK - TICHPX.pdf` (Chương 1 Tổng quan + các ví dụ minh họa đặc trưng thuật toán).
