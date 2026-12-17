# Kế hoạch triển khai: Quản lý thư viện câu lạc bộ đọc sách (`library`)

**Spec:** `docs/specs/library.md`

Kiến trúc theo Cách 1 (Node thuần, CommonJS, không cài gói npm): tách logic chuẩn hóa chuỗi (`src/text.js`), xử lý sách (`src/books.js`), xử lý phiếu mượn/trả/quá hạn (`src/loans.js`), còn `src/app.js` chỉ điều phối lệnh và giữ khối `USAGE`. Mọi thao tác dữ liệu đi qua `readData`/`writeData` (`src/store.js`), ngày hôm nay lấy từ `today()` (`src/dates.js`).

---

### Task 1: Tạo mô-đun chuẩn hóa chuỗi và mã

**Files:**
- Create: `src/text.js`

**Interfaces:**
- Consumes: Không phụ thuộc task trước.
- Produces: `trimInput`, `normalizeCode`, `normalizeText` từ `src/text.js`.
  - `trimInput(value)`: nhận chuỗi bất kỳ (hoặc `undefined`/`null`), trả về chuỗi đã bỏ khoảng trắng hai đầu, giữ nguyên hoa thường để in lại trong câu lỗi `Không có ...`.
  - `normalizeCode(value)`: trả về `trimInput(value).toUpperCase()` dùng để so khớp mã sách, mã bạn đọc và mã phiếu không phân biệt hoa thường.
  - `normalizeText(value)`: bỏ khoảng trắng hai đầu, gộp các khoảng trắng liên tiếp thành một dấu cách, đổi về chữ thường, tách dấu Unicode (`NFD`) và xóa dấu kết hợp (`/[\u0300-\u036f]/g`), đồng thời đổi `đ`/`Đ` thành `d`.
  - Export CommonJS: `module.exports = { trimInput, normalizeCode, normalizeText }`.

**Các bước:**
1. Tạo `src/text.js` với ba hàm thuần `trimInput`, `normalizeCode`, `normalizeText` không dùng thư viện ngoài.
2. Kiểm tra hành vi chuẩn hóa mã, khoảng trắng thừa, chữ hoa/thường, dấu tiếng Việt và chữ `đ`/`Đ`:
   - Run: `node -e "const t = require('./src/text'); console.log(JSON.stringify([t.trimInput('  s99  '), t.normalizeCode('  s03  '), t.normalizeText('  Đỗ   Hoàng   Yến '), t.normalizeText('Cấu trúc dữ liệu'), t.normalizeText('   ')]));"`
   - Expected: `["s99","S03","do hoang yen","cau truc du lieu",""]` và mã thoát 0.
3. Dừng lại để người dùng đọc diff.

---

### Task 2: Cài đặt lệnh xem danh sách sách

**Files:**
- Create: `src/books.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Không phụ thuộc task trước (dùng `readData` có sẵn từ `src/store.js`).
- Produces: `availableCopies`, `formatBookLine`, `listBooks` từ `src/books.js` và nhánh `books` trong `src/app.js`.
  - Từ `src/books.js`:
    - `availableCopies(book, loans)`: tính `book.copies` trừ số phần tử trong `loans` có `loan.book === book.code && loan.return_date === null`.
    - `formatBookLine(book, loans)`: trả về chuỗi `<code> | <name> | <author> | còn <available>/<copies>`.
    - `listBooks()`: đọc `books` và `loans` qua `readData`, trả về `{ code: 0, lines: [...] }` theo đúng thứ tự trong `books.json`.
    - Export CommonJS: `module.exports = { availableCopies, formatBookLine, listBooks }`.
  - Từ `src/app.js`: điều phối lệnh `books` trong `run(params)` gọi `listBooks()`.

**Các bước:**
1. Tạo `src/books.js` cài đặt `availableCopies`, `formatBookLine`, `listBooks` dùng `readData` từ `src/store.js`.
2. Sửa `src/app.js` để đọc lệnh đầu tiên từ `params`, khi là `'books'` thì trả về kết quả của `listBooks()`, các lệnh chưa cài vẫn trả `{ code: 1, errors: USAGE }`.
3. Kiểm tra tiêu chí 1 (danh sách sách và số bản còn):
   - Run: `node scripts/try.js books`
   - Expected:
     ```text
     S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
     S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
     S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
     S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
     S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
     S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
     S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
     S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
     mã thoát 0
     ```
4. Dừng lại để người dùng đọc diff.

---

### Task 3: Cài đặt lệnh mượn sách

**Files:**
- Create: `src/loans.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`trimInput`, `normalizeCode`), Task 2 (`availableCopies`), cùng `readData`, `writeData`, `today`, `addDays`, `daysBetween`, `formatDate`.
- Produces: `nextLoanCode`, `borrowBook` từ `src/loans.js` và nhánh `borrow` trong `src/app.js`.
  - Từ `src/loans.js`:
    - `nextLoanCode(loans)`: tìm số lớn nhất trong các mã dạng `PM<số>` của `loans` (mặc định `0` nếu rỗng), cộng 1, đệm đủ 3 chữ số (`PM010`).
    - `borrowBook(args)`: kiểm tra đúng 6 bước theo hợp đồng (`thiếu tham số` → `không có sách` → `không có bạn đọc` → `bạn đọc có phiếu quá hạn` → `bạn đọc đang giữ 3 cuốn` → `sách hết bản`); hợp lệ thì ghi phiếu mới (`borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`) qua `writeData('loans', loans)` và trả `{ code: 0, lines: [...] }`; lỗi thì không ghi dữ liệu và trả `{ code: 1, errors: [...] }`.
    - Export CommonJS: `module.exports = { nextLoanCode, borrowBook }`.
  - Từ `src/app.js`: điều phối lệnh `borrow` trong `run(params)` gọi `borrowBook(args)`.

**Các bước:**
1. Tạo `src/loans.js` cài đặt `nextLoanCode` và `borrowBook`:
   - Kiểm tra `rawBook = trimInput(args[0])`, `rawReader = trimInput(args[1])`; nếu một trong hai rỗng, trả lỗi `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`.
   - Tra sách và bạn đọc bằng `normalizeCode`; khi không tìm thấy, in lại đúng `rawBook` hoặc `rawReader`.
   - Xác định phiếu quá hạn của bạn đọc bằng điều kiện `loan.reader === reader.code && loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0` (hạn đúng hôm nay không bị tính quá hạn).
   - Đếm phiếu chưa trả của bạn đọc; nếu `>= 3`, trả lỗi `<reader.code> đang mượn 3 cuốn, không mượn thêm được`.
   - Kiểm tra `availableCopies(book, loans) <= 0`; nếu đúng, trả lỗi `Sách <book.code> đã hết bản`.
   - Khi mọi điều kiện hợp lệ, tạo phiếu mới bằng `nextLoanCode(loans)`, tính `due_date = addDays(currentDate, 14)`, gọi `writeData('loans', loans)` và trả câu xác nhận có ngày qua `formatDate(due_date)`.
2. Sửa `src/app.js` để gắn nhánh `'borrow'` gọi `borrowBook(args)`.
3. Kiểm tra các tiêu chí 2 đến 11:
   - Tiêu chí 2 (mượn hợp lệ, hạn hôm nay chưa quá hạn):
     - Run: `node scripts/try.js borrow S03 BD05`
     - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.
   - Tiêu chí 3 (mượn không phân biệt hoa thường):
     - Run: `node scripts/try.js borrow s03 bd05`
     - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.
   - Tiêu chí 4 (thiếu tham số):
     - Run: `node scripts/try.js borrow S01`
     - Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`.
   - Tiêu chí 5 (không có mã sách, giữ nguyên chữ gõ):
     - Run: `node scripts/try.js borrow s99 BD01`
     - Expected: `Không có sách s99` và `mã thoát 1`.
   - Tiêu chí 6 (không có mã bạn đọc, giữ nguyên chữ gõ):
     - Run: `node scripts/try.js borrow S01 bd09`
     - Expected: `Không có bạn đọc bd09` và `mã thoát 1`.
   - Tiêu chí 7 (bạn đọc có phiếu quá hạn):
     - Run: `node scripts/try.js borrow S05 BD04`
     - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.
   - Tiêu chí 8 (thứ tự kiểm lỗi: quá hạn báo trước hết bản):
     - Run: `node scripts/try.js borrow S02 BD04`
     - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.
   - Tiêu chí 9 (bạn đọc đang giữ 3 cuốn):
     - Run: `node scripts/try.js borrow S03 BD03`
     - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`.
   - Tiêu chí 10 (sách đã hết bản):
     - Run: `node scripts/try.js borrow S02 BD05`
     - Expected: `Sách S02 đã hết bản` và `mã thoát 1`.
   - Tiêu chí 11 (lỗi không làm thay đổi dữ liệu):
     - Run: `node scripts/try.js borrow S02 BD05 + books`
     - Expected:
       ```text
       $ node src/app.js borrow S02 BD05
       Sách S02 đã hết bản
       mã thoát 1
       $ node src/app.js books
       S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
       S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
       S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
       S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
       S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
       S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
       S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
       S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
       mã thoát 0
       ```
4. Dừng lại để người dùng đọc diff.

---

### Task 4: Cài đặt lệnh trả sách và liệt kê quá hạn

**Files:**
- Modify: `src/loans.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`trimInput`, `normalizeCode`), Task 3 (`src/loans.js`), cùng `readData`, `writeData`, `today`, `daysBetween`, `formatDate`.
- Produces: `returnBook`, `listOverdue` từ `src/loans.js` và nhánh `return`, `overdue` trong `src/app.js`.
  - Bổ sung vào `src/loans.js`:
    - `returnBook(args)`: kiểm tra thiếu mã phiếu (`Cách dùng: node src/app.js return <mã phiếu>`), không có phiếu (`Không có phiếu <rawLoan>`), phiếu đã trả (`Phiếu <loan.code> đã trả ngày <dd/mm/yyyy>`); hợp lệ thì gán `return_date = today()`, ghi qua `writeData('loans', loans)`, trả dòng xác nhận kèm `(trễ <n> ngày)` nếu `daysBetween(loan.due_date, loan.return_date) > 0`.
    - `listOverdue()`: lọc phiếu có `return_date === null && daysBetween(due_date, today()) > 0`, sắp xếp theo `due_date` tăng dần rồi `code` tăng dần; rỗng thì trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`, ngược lại trả từng dòng `<code> | <book> | <reader> | hạn <dd/mm/yyyy> | trễ <n> ngày`.
    - Export CommonJS cập nhật: `module.exports = { nextLoanCode, borrowBook, returnBook, listOverdue }`.
  - Từ `src/app.js`: điều phối lệnh `return` gọi `returnBook(args)` và lệnh `overdue` gọi `listOverdue()`.

**Các bước:**
1. Bổ sung `returnBook` và `listOverdue` vào `src/loans.js` và thêm hai hàm vào `module.exports`.
2. Sửa `src/app.js` để gắn nhánh `'return'` và `'overdue'` trong `run(params)`.
3. Kiểm tra các tiêu chí 12 đến 18 và bộ test hợp đồng:
   - Tiêu chí 12 (trả đúng hạn, mã phiếu chữ thường):
     - Run: `node scripts/try.js return pm004`
     - Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`.
   - Tiêu chí 13 (trả trễ hạn):
     - Run: `node scripts/try.js return PM003`
     - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`.
   - Tiêu chí 14 (thiếu mã phiếu):
     - Run: `node scripts/try.js return`
     - Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`.
   - Tiêu chí 15 (không có mã phiếu, giữ nguyên chữ gõ):
     - Run: `node scripts/try.js return pm999`
     - Expected: `Không có phiếu pm999` và `mã thoát 1`.
   - Tiêu chí 16 (phiếu đã trả trước đó):
     - Run: `node scripts/try.js return PM001`
     - Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`.
   - Tiêu chí 17 (liệt kê phiếu quá hạn xếp hạn sớm trước):
     - Run: `node scripts/try.js overdue`
     - Expected:
       ```text
       PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
       PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
       mã thoát 0
       ```
   - Tiêu chí 18 (không còn phiếu quá hạn sau khi trả hết):
     - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
     - Expected:
       ```text
       $ node src/app.js return PM003
       Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)
       mã thoát 0
       $ node src/app.js return PM009
       Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)
       mã thoát 0
       $ node src/app.js overdue
       Không có phiếu quá hạn
       mã thoát 0
       ```
   - Bộ test hợp đồng 18 ca:
     - Run: `npm test`
     - Expected: `tests 18`, `pass 18`, `fail 0` và mã thoát 0.
4. Dừng lại để người dùng đọc diff.

---

### Task 5: Cài đặt lệnh tìm kiếm sách, cập nhật cách dùng và AGENTS.md

**Files:**
- Modify: `src/books.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`normalizeText`), Task 2 (`formatBookLine`), Task 3 (`borrow` cho ca kiểm nối lệnh), cùng `readData`.
- Produces: `searchBooks` từ `src/books.js`, nhánh `search` + dòng `USAGE` trong `src/app.js`, và cập nhật lệnh `search` + mô-đun mới trong `AGENTS.md`.
  - Bổ sung vào `src/books.js`:
    - `searchBooks(args)`: ghép `args` bằng một dấu cách, chuẩn hóa qua `normalizeText`; nếu rỗng thì trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`; ngược lại lọc các sách theo thứ tự `books.json` có `normalizeText(book.name)` hoặc `normalizeText(book.author)` chứa từ khóa (gồm cả sách còn `0`), không khớp sách nào thì trả `{ code: 0, lines: ['Không tìm thấy sách phù hợp'] }`, có kết quả thì định dạng từng dòng bằng `formatBookLine(book, loans)`.
    - Export CommonJS cập nhật: `module.exports = { availableCopies, formatBookLine, listBooks, searchBooks }`.
  - Từ `src/app.js`: điều phối lệnh `search` gọi `searchBooks(args)` và bổ sung dòng `'  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả'` vào mảng `USAGE`.
  - Từ `AGENTS.md`: thêm lệnh `node scripts/try.js search mang` vào mục `## Lệnh` và ghi ngắn 3 mô-đun `src/text.js`, `src/books.js`, `src/loans.js` vào `## Cấu trúc thư mục` (giữ tổng số dòng có chữ không quá 60).

**Các bước:**
1. Bổ sung `searchBooks(args)` vào `src/books.js` (dùng `normalizeText` từ `src/text.js`, `readData` từ `src/store.js`, `formatBookLine` từ Task 2) và thêm `searchBooks` vào `module.exports`.
2. Sửa `src/app.js`: thêm dòng hướng dẫn lệnh `search <từ khóa>` vào `USAGE` và gắn nhánh `'search'` trong `run(params)` gọi `searchBooks(args)`.
3. Cập nhật `AGENTS.md`: thêm lệnh `node scripts/try.js search mang` vào `## Lệnh` và cập nhật `## Cấu trúc thư mục` (không quá 60 dòng có chữ).
4. Kiểm tra các tiêu chí 19 đến 27 và chạy lại bộ test hợp đồng:
   - Tiêu chí 19 (tìm theo tên không dấu, chữ thường):
     - Run: `node scripts/try.js search mang`
     - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`.
   - Tiêu chí 20 (tìm cụm nhiều từ không cần ngoặc kép, giữ thứ tự `books.json`, gồm cả sách còn 0):
     - Run: `node scripts/try.js search du lieu`
     - Expected:
       ```text
       S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
       S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
       mã thoát 0
       ```
   - Tiêu chí 21 (tìm theo tác giả không dấu, chữ thường):
     - Run: `node scripts/try.js search hung`
     - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.
   - Tiêu chí 22 (tìm chữ `đ`/`Đ` khi gõ `d`):
     - Run: `node scripts/try.js search do`
     - Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` và `mã thoát 0`.
   - Tiêu chí 23 (số bản còn cập nhật sau khi mượn):
     - Run: `node scripts/try.js borrow S03 BD05 + search mang`
     - Expected:
       ```text
       $ node src/app.js borrow S03 BD05
       Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027
       mã thoát 0
       $ node src/app.js search mang
       S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3
       mã thoát 0
       ```
   - Tiêu chí 24 (không có sách nào khớp):
     - Run: `node scripts/try.js search python`
     - Expected: `Không tìm thấy sách phù hợp` và `mã thoát 0`.
   - Tiêu chí 25 (thiếu từ khóa):
     - Run: `node scripts/try.js search`
     - Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`.
   - Tiêu chí 26 (từ khóa chỉ gồm khoảng trắng):
     - Run: `node scripts/try.js search "   "`
     - Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`.
   - Tiêu chí 27 (lệnh không tồn tại in đủ khối cách dùng 5 lệnh):
     - Run: `node scripts/try.js delete-all`
     - Expected:
       ```text
       Cách dùng:
         node src/app.js books                           danh sách sách và số bản còn
         node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày
         node src/app.js return <mã phiếu>               trả sách
         node src/app.js overdue                         phiếu quá hạn chưa trả
         node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả
       mã thoát 1
       ```
   - Kiểm tra hồi quy bộ test hợp đồng:
     - Run: `npm test`
     - Expected: `tests 18`, `pass 18`, `fail 0` và mã thoát 0.
5. Dừng lại để người dùng đọc diff.
