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

function returnBook(args) {
  const list = args || [];
  const rawLoan = trimInput(list[0]);
  if (!rawLoan) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js return <mã phiếu>'],
    };
  }

  const loans = readData('loans');
  const loanCode = normalizeCode(rawLoan);
  const loan = loans.find((item) => normalizeCode(item.code) === loanCode);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  }

  if (loan.return_date !== null) {
    return {
      code: 1,
      errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`],
    };
  }

  const currentDate = today();
  loan.return_date = currentDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, currentDate);
  const lateNote = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [
      `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateNote}`,
    ],
  };
}

function listOverdue() {
  const loans = readData('loans');
  const currentDate = today();
  const overdueLoans = loans
    .filter(
      (loan) =>
        loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0
    )
    .sort((a, b) => {
      if (a.due_date !== b.due_date) {
        return a.due_date < b.due_date ? -1 : 1;
      }
      if (a.code !== b.code) {
        return a.code < b.code ? -1 : 1;
      }
      return 0;
    });

  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdueLoans.map((loan) => {
    const lateDays = daysBetween(loan.due_date, currentDate);
    return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

module.exports = { nextLoanCode, borrowBook, returnBook, listOverdue };
