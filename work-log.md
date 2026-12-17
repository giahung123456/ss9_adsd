# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): `library`
Bản Antigravity: Antigravity IDE (Windows)
Mô hình agent đã dùng: Gemini 4 Neon
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Lượt 4 Brainstorm từng gặp giới hạn tạm thời (429), chờ một lát rồi tiếp tục bình thường; không có phần nào phải đổi sang tự làm.

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi nguyên văn lời giao mở hỏi đáp đề `library`. | Đọc repo (`docs/contract.md`, `AGENTS.md`, `data/`), hỏi: "Mình nên thêm lệnh mới tên gì và tìm từ khóa trên trường nào của sách?" Đề xuất A (`search <từ khóa>` tìm cả tên sách và tác giả), B (chỉ tên sách), C (mã, tên và tác giả). | Chưa chốt, chờ trả lời câu 1 |
| 2 | Brainstorm | Chọn phương án A (`search <từ khóa>` tìm tên sách và tác giả theo lời chị Ngọc). | Chốt tên lệnh và phạm vi tìm; hỏi: "Cách so khớp từ khóa (hoa/thường, dấu tiếng Việt và từ khóa nhiều chữ) nên xử lý thế nào?" Đề xuất A (không phân biệt hoa thường, bỏ dấu kể cả `đ/Đ` → `d`, gộp nhiều đối số), B (giữ dấu), C (chỉ 1 đối số). | Lệnh mới `search <từ khóa>`, tìm trên cả `name` và `author` |
| 3 | Brainstorm | Chọn phương án A (không phân biệt hoa thường, bỏ dấu kể cả `đ/Đ`, gộp nhiều đối số). | Chốt cách chuẩn hóa chuỗi; hỏi: "Kết quả của lệnh `search` nên trình bày ra sao và có hiển thị cả sách hiện đã hết bản không?" Đề xuất A (in mọi sách khớp theo thứ tự `books.json`, định dạng giống `books` gồm cả sách hết bản), B (ẩn sách hết bản), C (xếp sách còn lên trước). | Chuẩn hóa không dấu (kể cả `đ/Đ` → `d`), không hoa thường, gộp nhiều từ thành cụm |
| 4 | Brainstorm | Chọn phương án A (in mọi sách khớp theo thứ tự `books.json`, kèm số bản còn/tổng). | Chốt định dạng kết quả; hỏi: "Với lệnh `search`, khi không có sách nào khớp và khi thiếu từ khóa (hoặc chỉ nhập khoảng trắng), chương trình nên in câu gì và trả mã thoát nào?" Đề xuất A (`Không tìm thấy sách phù hợp` mã thoát 0; thiếu/rỗng in `Cách dùng: node src/app.js search <từ khóa>` ra stderr mã thoát 1). | In mọi sách khớp theo thứ tự `books.json`, định dạng giống `books`, gồm cả sách còn 0 |
| 5 | Brainstorm | Chọn phương án A, chốt đúng 5 lệnh (chị Ngọc tự sửa tệp khi thêm/sửa sách), yêu cầu nêu các cách làm và trình bày thiết kế. | Nêu 3 cách làm (Cách 1 khuyên dùng: tách `src/text.js`, `src/books.js`, `src/loans.js`, `src/app.js`; Cách 2: gộp `src/library.js`; Cách 3: thư mục `src/commands/`), trình bày thiết kế đầy đủ và hỏi: "Điều gì sai hoặc còn thiếu?" | Không khớp: `Không tìm thấy sách phù hợp` (mã thoát 0); thiếu/rỗng từ khóa: in cách dùng `search` (mã thoát 1); tổng 5 lệnh |
| 6 | Brainstorm | Chọn Cách 1, xác nhận thiết kế đúng và yêu cầu ghi spec vào `docs/specs/library.md`. | Ghi bản nháp `docs/specs/library.md` (25 tiêu chí, dòng chờ duyệt), không sửa mã nguồn và không commit. | Chốt kiến trúc Cách 1 (`src/text.js`, `src/books.js`, `src/loans.js`, `src/app.js`) và xuất bản nháp spec |
| 7 | Plan | Hội thoại mới: gửi nguyên văn câu lập plan cho `docs/specs/library.md`. | Đọc spec đã duyệt, `docs/contract.md`, `AGENTS.md`, viết `docs/plans/library.md` gồm 5 task nhỏ theo Cách 1, phủ đủ 27 tiêu chí và `npm test`, không sửa tệp khác, không commit. | Có bản nháp plan 5 task tại `docs/plans/library.md` |
| 8 | Task 1 | Hội thoại mới: giao làm Task 1 trong `docs/plans/library.md`. | Tạo `src/text.js` với `trimInput`, `normalizeCode`, `normalizeText`; chạy lệnh kiểm `node -e ...` ra `["s99","S03","do hoang yen","cau truc du lieu",""]` mã thoát 0; dừng chờ đọc diff. | Hoàn tất mô-đun `src/text.js` |
| 9 | Task 2 | Hội thoại mới: giao làm Task 2 trong `docs/plans/library.md`. | Tạo `src/books.js` (`availableCopies`, `formatBookLine`, `listBooks`) và gắn nhánh `books` trong `src/app.js`; chạy `node scripts/try.js books` in đủ 8 đầu sách S01–S08 mã thoát 0; dừng chờ đọc diff. | Hoàn tất lệnh `books` |
| 10 | Task 3 | Hội thoại mới: giao làm Task 3 trong `docs/plans/library.md`. | Tạo `src/loans.js` (`nextLoanCode`, `borrowBook` đủ thứ tự 6 lỗi) và gắn nhánh `borrow` trong `src/app.js`; chạy đủ 10 lệnh kiểm tiêu chí 2–11 đạt hết, `data/loans.json` giữ nguyên; dừng chờ đọc diff. | Hoàn tất lệnh `borrow` |
| 11 | Task 4 | Hội thoại mới: giao làm Task 4 trong `docs/plans/library.md`. | Bổ sung `returnBook`, `listOverdue` vào `src/loans.js` và gắn nhánh `return`, `overdue` trong `src/app.js`; chạy đủ tiêu chí 12–18 và `npm test` báo 18/18 qua; dừng chờ đọc diff. | Hoàn tất lệnh `return`, `overdue` và qua 18/18 test hợp đồng |
| 12 | Task 5 | Hội thoại mới: giao làm Task 5 trong `docs/plans/library.md`. | Bổ sung `searchBooks` vào `src/books.js`, thêm `search` vào `USAGE` và `run()` trong `src/app.js`, cập nhật `AGENTS.md` (lệnh `search mang` và 3 mô-đun `src/`); chạy tiêu chí 19–27 và `npm test` 18/18 qua; dừng chờ đọc diff. | Hoàn tất lệnh `search`, cập nhật `USAGE` và `AGENTS.md` |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Dòng trạng thái duyệt ở đầu tệp `docs/specs/library.md` | Sửa | Đổi từ `Người duyệt: (chờ) · Trạng thái: chờ duyệt` sang `Người duyệt: Đỗ Gia Hưng · Trạng thái: đã duyệt` sau khi đối chiếu xong với `docs/contract.md` và `data/`. |
| 2 | Spec | Các tiêu chí nhiều dòng (1, 15, 16, 18, 21, 25 trong bản nháp) dùng khối mã ba dấu nháy | Sửa | Chuyển toàn bộ dòng kết quả mong đợi sang từng cụm dấu nháy đơn `` `...` `` trên cùng đoạn tiêu chí để khớp chuẩn so từng dòng cụ thể; riêng tiêu chí lệnh không tồn tại kiểm các dòng đặc trưng không bắt đầu bằng `node ` để tránh hiểu nhầm là lệnh thứ hai. |
| 3 | Spec | Mô tả tiêu chí 17, 18, 20 trong bản nháp có dấu backtick thừa (`search`, `books.json`, `đ/Đ`, `d`) trước lệnh | Sửa | Bỏ các dấu backtick mô tả không phải đầu ra màn hình để mọi chuỗi trong backtick sau lệnh đều là kết quả in ra thật. |
| 4 | Spec | Trường hợp biên của hợp đồng (`docs/contract.md` mục 1 và 3.2) | Sửa | Bổ sung tiêu chí kiểm thứ tự ưu tiên lỗi (`borrow S02 BD04` báo quá hạn trước hết bản), giữ nguyên chữ người dùng gõ ở câu lỗi (`borrow s99 BD01`, `borrow S01 bd09`, `return pm999`), và kiểm dữ liệu không đổi sau lỗi (`borrow S02 BD05 + books`); ghi chú rõ `PM008` của `BD05` hạn đúng 18/12/2026 nên chưa quá hạn. |
| 5 | Spec | Mục `## User story` và `## Ngoài phạm vi` | Giữ | Đúng cấu trúc "Là ..., mình muốn ..., để ..." theo lời chị Ngọc và liệt kê đủ 5 hạng mục ngoài phạm vi (thêm/sửa sách, gia hạn/phạt, lọc riêng sách còn, phân trang, giao diện web/CSDL). |
| 6 | Plan | Cách chia 5 task nhỏ theo kiến trúc Cách 1 và lệnh kiểm `Run:`/`Expected:` | Giữ | Thứ tự phụ thuộc hợp lý (`src/text.js` → `src/books.js` → `src/loans.js` → `return`/`overdue` → `search`), phủ đủ 27 tiêu chí spec và `npm test`, không có task ôm cả app và không có bước `git commit`. |
| 7 | Plan | Mục `**Interfaces:**` của các task 1–5 | Sửa | Bổ sung tóm tắt tên hàm và task phụ thuộc ngay trên dòng `Consumes:` và `Produces:` để kiểm tra thứ tự phụ thuộc rõ ràng hơn khi đối chiếu. |
| 8 | Plan | Phạm vi tệp của Task 5 (`**Files:**` và `**Các bước:**`) | Sửa | Thêm `- Modify: \`AGENTS.md\`` vào Task 5 để cuối dự án bổ sung lệnh mẫu `node scripts/try.js search mang` và mô tả 3 mô-đun mới trong `src/` mà vẫn giữ dưới 60 dòng có chữ. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | 020c9b7 | Agent | `node -e "const t = require('./src/text'); console.log(JSON.stringify([t.trimInput('  s99  '), t.normalizeCode('  s03  '), t.normalizeText('  Đỗ   Hoàng   Yến '), t.normalizeText('Cấu trúc dữ liệu'), t.normalizeText('   ')]));"` | In `["s99","S03","do hoang yen","cau truc du lieu",""]`, mã thoát 0 | Giữ | Đọc toàn bộ `src/text.js` (21 dòng), kiểm `git status --short` chỉ có `src/text.js`, không đụng tệp khác hay `data/`. |
| Task 2 | aaf8eff | Agent | `node scripts/try.js books` | In đủ 8 dòng S01–S08 khớp hợp đồng (S02 còn 0/1, S03 còn 2/3, S07 còn 0/1), mã thoát 0 | Giữ | Đọc `src/books.js` và diff `src/app.js`; dùng `readData` chuẩn, không sửa `data/` hay lệnh khác. |
| Task 3 | 285a2b5 | Agent | `node scripts/try.js borrow S03 BD05`, `node scripts/try.js borrow s03 bd05`, `node scripts/try.js borrow S01`, `node scripts/try.js borrow s99 BD01`, `node scripts/try.js borrow S01 bd09`, `node scripts/try.js borrow S05 BD04`, `node scripts/try.js borrow S02 BD04`, `node scripts/try.js borrow S03 BD03`, `node scripts/try.js borrow S02 BD05`, `node scripts/try.js borrow S02 BD05 + books` | Cả 10 lệnh kiểm (tiêu chí 2–11) khớp từng chữ và mã thoát; dữ liệu không đổi khi lỗi | Giữ | Đọc `src/loans.js` và diff `src/app.js`: đúng thứ tự 6 bước kiểm lỗi, sinh mã `PM010`, dùng `today()`/`addDays`/`formatDate` và `writeData`. |
| Task 4 | ba381b4 | Agent | `node scripts/try.js return pm004`, `node scripts/try.js return PM003`, `node scripts/try.js return`, `node scripts/try.js return pm999`, `node scripts/try.js return PM001`, `node scripts/try.js overdue`, `node scripts/try.js return PM003 + return PM009 + overdue`, `npm test` | Cả 7 lệnh kiểm tiêu chí 12–18 khớp hoàn toàn; `npm test`: 18/18 ca qua, 0 lỗi | Giữ | Đọc diff `src/loans.js` và `src/app.js`: xử lý đúng trả đúng hạn/trễ hạn, sắp xếp quá hạn theo `due_date` rồi `code`, không sửa `test/contract.test.js` hay `data/`. |
| Task 5 | 44385a9 | Agent | `node scripts/try.js search mang`, `node scripts/try.js search du lieu`, `node scripts/try.js search hung`, `node scripts/try.js search do`, `node scripts/try.js borrow S03 BD05 + search mang`, `node scripts/try.js search python`, `node scripts/try.js search`, `node scripts/try.js search "   "`, `node scripts/try.js delete-all`, `TODAY=2026-12-23 node scripts/try.js overdue`, `npm test` | Cả 9 tiêu chí 19–27 đạt; thử `TODAY=2026-12-23` ra đủ 4 phiếu quá hạn (PM003, PM009, PM008, PM002); `npm test` 18/18 qua | Giữ | Đọc diff `src/books.js`, `src/app.js` và `AGENTS.md` (30 dòng có chữ ≤ 60); dữ liệu `data/` và tệp hợp đồng/spec nguyên vẹn. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2

Chọn A: lệnh search <từ khóa>, tìm trong cả tên sách và tác giả. Chị Ngọc nói các bạn hay hỏi kiểu "có sách nào về mạng không", "có sách của thầy Hùng không", cần gõ một chữ là ra.

### Lượt 3

Chọn A: không phân biệt hoa thường, bỏ dấu tiếng Việt (kể cả đ/Đ) và gộp nhiều đối số thành một cụm từ. Chị Ngọc nói nhiều bạn gõ không dấu, gõ chữ thường.

### Lượt 4

Chọn A: in tất cả sách khớp theo thứ tự books.json, giữ định dạng giống lệnh books kèm còn <còn>/<tổng>. Chị Ngọc cần biết còn hay hết để trả lời luôn, không cần phân trang hay sắp xếp cầu kỳ.

### Lượt 5

Chọn A và chốt đúng 5 lệnh (4 lệnh hợp đồng và search). Chị Ngọc nói thêm/sửa sách thì chị tự sửa tệp, chưa cần lệnh. Bạn nêu các cách làm và trình bày lại thiết kế nhé.

### Lượt 6

Chọn Cách 1. Thiết kế đúng rồi, không thiếu gì. Ghi spec vào docs/specs/library.md theo đúng định dạng đã dặn ở lượt 1 nhé.

### Lượt 7

Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.

### Lượt 8

Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9

Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10

Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 11

Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 12

Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
