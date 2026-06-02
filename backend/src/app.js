const express = require('express');
const cors = require('cors');
const routes = require('./routes');

const app = express();

app.use(cors());
app.use(express.json());

// mount API routes under /api
app.use('/api', routes);

// root health check
app.get('/', (req, res) => {
  res.json({ ok: true, name: 'gestao-financeira-api' });
});

// basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ ok: false, error: err.message || 'Internal Server Error' });
});

module.exports = app;
