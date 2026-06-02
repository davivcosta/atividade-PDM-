module.exports = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    return next();
  } catch (e) {
    const details = e.errors ? e.errors.map(err => ({ path: err.path, message: err.message })) : [];
    return res.status(400).json({ error: 'Dados inválidos', details });
  }
};
