# Quy ước dự án Thư viện câu lạc bộ đọc sách (`library`)

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử lệnh trên bản sao dữ liệu (hôm nay mặc định `18/12/2026`, không sửa `data/`): `node scripts/try.js books`
- Chạy thử phiếu quá hạn trên bản sao dữ liệu: `node scripts/try.js overdue`
- Chạy thử tìm kiếm sách theo tên hoặc tác giả: `node scripts/try.js search mang`
- Chạy nhiều lệnh nối tiếp trên cùng một bản sao dữ liệu: `node scripts/try.js borrow S03 BD05 + books`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI (`run(params)`), đọc đối số, gọi hàm xử lý, trả `{ code, lines, errors }` và giữ khối `USAGE`
- `src/text.js`: `trimInput`, `normalizeCode`, `normalizeText` chuẩn hóa mã và chuỗi không dấu tiếng Việt
- `src/books.js`: `availableCopies`, `formatBookLine`, `listBooks`, `searchBooks` xử lý danh sách và tìm kiếm sách
- `src/loans.js`: `nextLoanCode`, `borrowBook`, `returnBook`, `listOverdue` xử lý mượn, trả và quá hạn
- `src/store.js`: `readData`, `writeData` đọc/ghi JSON qua biến môi trường `APP_DATA` (mặc định `data/`)
- `src/dates.js`: `today()`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday` xử lý ngày theo UTC
- `data/books.json`, `data/readers.json`, `data/loans.json`: dữ liệu thật của thư viện (8 đầu sách, 5 bạn đọc, 9 phiếu)
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`books`, `borrow`, `return`, `overdue`), câu lỗi và mã thoát
- `scripts/try.js`: chép `data/` ra thư mục tạm, đặt `TODAY=2026-12-18`, chạy lệnh thử và in `mã thoát N`
- `test/contract.test.js`: bộ test hợp đồng 18 ca (không sửa tệp này)

## Quy ước code
- Dùng Node thuần, CommonJS (`require`, `module.exports`), không cài thêm gói npm.
- Mọi thao tác đọc/ghi dữ liệu bắt buộc đi qua `readData`, `writeData` trong `src/store.js`; ngày hôm nay lấy từ `today()` trong `src/dates.js`.
- Tách logic nghiệp vụ sang các mô-đun nhỏ trong `src/`; `src/app.js` chỉ điều phối lệnh, trả `{ code, lines, errors }`.
- Thành công: in qua `console.log` (`lines`), mã thoát `0`; lỗi người dùng: in đúng một dòng qua `console.error` (`errors`), không in gì ra `stdout`, mã thoát `1`, không đổi dữ liệu.
- Chuẩn hóa mã sách/bạn đọc/phiếu khi tra cứu (bỏ khoảng trắng hai đầu, không phân biệt hoa thường); kết quả luôn in mã viết hoa theo dữ liệu, câu lỗi `Không có ...` in đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu.
- Lưu ngày dạng `YYYY-MM-DD`, hiển thị dạng `dd/mm/yyyy` bằng `formatDate`; mọi câu in và thứ tự kiểm lỗi bám đúng `docs/contract.md`.

## Không được làm
- Không sửa trực tiếp các tệp trong `data/` (kể cả khi chạy thử; luôn chạy thử bằng `node scripts/try.js ...`).
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json` hay tệp spec đã duyệt.
- Không cài thêm gói npm hay dùng thư viện ngoài.
- Không tự chạy `git add` hay `git commit` (agent dừng sau mỗi bước để người làm đọc diff và commit).
