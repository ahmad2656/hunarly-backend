const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const clean = (data) => {
  if (Array.isArray(data)) {
    return data.map(clean);
  }
  if (isPlainObject(data)) {
    const result = {};
    for (const key of Object.keys(data)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      result[key] = clean(data[key]);
    }
    return result;
  }
  return data;
};

const sanitizeInput = (req, res, next) => {
  if (req.body) req.body = clean(req.body);
  if (req.params) req.params = clean(req.params);
  next();
};

module.exports = sanitizeInput;
