const normalizeList = (list) => [
  ...new Set(
    (list || [])
      .map((item) => String(item).trim().toLowerCase())
      .filter(Boolean),
  ),
];

module.exports = normalizeList;
