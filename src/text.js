// Chuẩn hóa chuỗi và mã phục vụ tra cứu không phân biệt hoa thường, dấu tiếng Việt và khoảng trắng thừa.

function trimInput(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function normalizeCode(value) {
  return trimInput(value).toUpperCase();
}

function normalizeText(value) {
  return trimInput(value)
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

module.exports = { trimInput, normalizeCode, normalizeText };
