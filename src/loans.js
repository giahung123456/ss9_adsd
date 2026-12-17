// Xử lý phiếu mượn sách theo hợp đồng thư viện.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const { trimInput, normalizeCode } = require('./text');
const { availableCopies } = require('./books');

function nextLoanCode(loans) {
  let max = 0;
  for (const loan of loans) {
    const match = /^PM(\d+)$/.exec(normalizeCode(loan.code));
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > max) max = num;
    }
  }
  return `PM${String(max + 1).padStart(3, '0')}`;
}

function borrowBook(args) {
  const list = args || [];
  const rawBook = trimInput(list[0]);
  const rawReader = trimInput(list[1]);
  if (!rawBook || !rawReader) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'],
    };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const bookCode = normalizeCode(rawBook);
  const book = books.find((item) => normalizeCode(item.code) === bookCode);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const readerCode = normalizeCode(rawReader);
  const reader = readers.find((item) => normalizeCode(item.code) === readerCode);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const currentDate = today();
  const activeReaderLoans = loans.filter(
    (loan) => loan.reader === reader.code && loan.return_date === null
  );
  const hasOverdue = activeReaderLoans.some(
    (loan) => daysBetween(loan.due_date, currentDate) > 0
  );
  if (hasOverdue) {
    return {
      code: 1,
      errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`],
    };
  }

  if (activeReaderLoans.length >= 3) {
    return {
      code: 1,
      errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`],
    };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(currentDate, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [
      `Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`,
    ],
  };
}

module.exports = { nextLoanCode, borrowBook };
