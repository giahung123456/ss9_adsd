# Đặc tả chương trình quản lý thư viện câu lạc bộ đọc sách (`library`)

Người duyệt: Đỗ Gia Hưng · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người quản lý thư viện câu lạc bộ đọc sách), mình muốn dùng chương trình dòng lệnh hỗ trợ 4 lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`) và lệnh tìm kiếm mới (`search <từ khóa>`), để ghi nhận mượn/trả đúng quy định, tra nhanh phiếu quá hạn mà không phải dò sổ tay cuối tuần, đồng thời trả lời ngay cho bạn đọc khi họ hỏi thư viện có sách theo chủ đề hay tác giả nào không (kèm tình trạng còn/hết bản).

## Tiêu chí chấp nhận

Quy ước chung: giữ nguyên hoàn toàn hợp đồng 4 lệnh trong `docs/contract.md`; tách logic nghiệp vụ theo Cách 1 (`src/text.js`, `src/books.js`, `src/loans.js`, còn `src/app.js` chỉ điều phối). Lệnh `search <từ khóa>` gộp các đối số sau `search` bằng một dấu cách, bỏ khoảng trắng thừa hai đầu và gộp khoảng trắng liên tiếp thành một, so khớp chuỗi con không phân biệt hoa thường và bỏ dấu tiếng Việt (kể cả `đ/Đ` → `d`) trên cả tên sách (`name`) và tác giả (`author`), in mọi sách khớp (kể cả sách còn `0`) theo thứ tự `books.json` cùng định dạng với `books`. Mọi câu lỗi in đúng một dòng (hoặc khối `Cách dùng:`) ra `stderr`, không in gì ra `stdout` và giữ nguyên dữ liệu.

1. Xem danh sách toàn bộ sách và số bản còn: `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.

2. Mượn sách hợp lệ (bạn đọc có phiếu hạn trả đúng hôm nay 18/12/2026 chưa bị tính quá hạn, hạn trả mới sau 14 ngày): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.

3. Mượn sách không phân biệt hoa thường cho mã sách và mã bạn đọc: `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.

4. Lỗi mượn sách do thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.

5. Lỗi mượn sách do không có mã sách (in lại đúng chữ người dùng gõ): `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.

6. Lỗi mượn sách do không có mã bạn đọc (in lại đúng chữ người dùng gõ): `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.

7. Lỗi mượn sách do bạn đọc đang có phiếu quá hạn: `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.

8. Thứ tự kiểm lỗi khi mượn (bạn đọc quá hạn được báo trước lỗi sách hết bản): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.

9. Lỗi mượn sách do bạn đọc đang giữ đủ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.

10. Lỗi mượn sách do sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.

11. Lỗi mượn sách không làm thay đổi dữ liệu số bản còn: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.

12. Trả sách đúng hạn (không phân biệt hoa thường mã phiếu): `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.

13. Trả sách trễ hạn: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.

14. Lỗi trả sách do thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.

15. Lỗi trả sách do không có mã phiếu (in lại đúng chữ người dùng gõ): `node scripts/try.js return pm999` → `Không có phiếu pm999` → mã thoát 1.

16. Lỗi trả sách do phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.

17. Xem danh sách phiếu quá hạn (xếp hạn sớm trước): `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.

18. Xem phiếu quá hạn khi đã trả hết phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `Đã trả phiếu PM009: S07 của BD02 (trễ 3 ngày)`, `Không có phiếu quá hạn` → mã thoát 0.

19. Tìm sách theo tên không dấu, chữ thường: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.

20. Tìm sách theo cụm nhiều từ không cần ngoặc kép (trả về cả sách đã hết bản theo đúng thứ tự danh sách sách): `node scripts/try.js search du lieu` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.

21. Tìm sách theo tên tác giả không dấu, chữ thường: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.

22. Tìm sách có chữ đ/Đ khi người dùng gõ chữ d: `node scripts/try.js search do` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.

23. Tìm sách phản ánh số bản còn cập nhật sau khi mượn: `node scripts/try.js borrow S03 BD05 + search mang` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.

24. Tìm sách khi không có sách nào khớp: `node scripts/try.js search python` → `Không tìm thấy sách phù hợp` → mã thoát 0.

25. Lỗi tìm sách do thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

26. Lỗi tìm sách do từ khóa chỉ gồm khoảng trắng: `node scripts/try.js search "   "` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

27. Lỗi khi gõ lệnh không tồn tại (in khối cách dùng có đủ 5 lệnh): `node scripts/try.js delete-all` → `Cách dùng:`, `danh sách sách và số bản còn`, `tìm sách theo tên hoặc tác giả` → mã thoát 1.

## Ngoài phạm vi

- Thêm, sửa, xóa đầu sách hoặc bạn đọc qua CLI (chị Ngọc tự cập nhật trực tiếp tệp JSON khi cần).
- Gia hạn phiếu mượn, đặt trước sách đang hết bản, tính tiền phạt quá hạn, gửi thông báo nhắc trả tự động.
- Xem lịch sử hoặc danh sách phiếu đang mượn theo từng bạn đọc.
- Lọc riêng sách còn bản, phân trang hoặc sắp xếp lại kết quả tìm kiếm khác với thứ tự trong `books.json`.
- Giao diện đồ họa/web hoặc lưu trữ bằng cơ sở dữ liệu ngoài các tệp JSON trong `data/`.
