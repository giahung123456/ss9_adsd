// Xử lý danh sách sách, tìm kiếm sách và tính số bản còn của từng đầu sách.
const { readData } = require('./store');
const { normalizeText } = require('./text');

function availableCopies(book, loans) {
  const borrowed = loans.filter(
    (loan) => loan.book === book.code && loan.return_date === null
  ).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  const available = availableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${available}/${book.copies}`;
}

function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map((book) => formatBookLine(book, loans));
  return { code: 0, lines };
}

function searchBooks(args) {
  const keyword = normalizeText((args || []).join(' '));
  if (!keyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    (book) =>
      normalizeText(book.name).includes(keyword) ||
      normalizeText(book.author).includes(keyword)
  );

  if (matched.length === 0) {
    return { code: 0, lines: ['Không tìm thấy sách phù hợp'] };
  }

  const lines = matched.map((book) => formatBookLine(book, loans));
  return { code: 0, lines };
}

module.exports = { availableCopies, formatBookLine, listBooks, searchBooks };
