const express = require('express');
const router = express.Router();

const authRouter = require('./auth.routes');
const transactionsRouter = require('./transactions');
const categoriesRouter = require('./categories.routes');

// Mount sub-routers
router.use('/auth', authRouter);
router.use('/transactions', transactionsRouter);
router.use('/categories', categoriesRouter);

module.exports = router;
