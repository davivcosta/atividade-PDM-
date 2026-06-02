const express = require('express');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

// protect all transaction routes
router.use(auth);

const createSchema = z.object({
  description: z.string().min(1),
  value: z.number().positive(),
  date: z.string().refine((d) => !isNaN(Date.parse(d)), { message: 'Data inválida' }),
  categoryId: z.string().min(1)
});

const updateSchema = createSchema.partial();

/**
 * GET /transactions?month=4&year=2026
 * Returns transactions for authenticated user.
 * If month & year provided, filters transactions where date >= firstDay and date < firstDayNextMonth
 * Example response:
 * { ok: true, transactions: [ { id, description, value, date, userId, category: { ... }, createdAt, updatedAt } ] }
 */
router.get('/', async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const where = { userId: req.userId };

    if (month && year) {
      const m = Number(month);
      const y = Number(year);
      if (!Number.isInteger(m) || !Number.isInteger(y)) return res.status(400).json({ error: 'month/year inválidos' });

      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 1);
      where.date = { gte: start, lt: end };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      include: { category: true }
    });

    return res.json({ ok: true, transactions });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /transactions
 * Body: { description, value, date, categoryId }
 * Example response:
 * { ok: true, transaction: { ... } }
 */
router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const { description, value, date, categoryId } = req.body;

    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) return res.status(400).json({ error: 'Categoria não encontrada' });
    // allow using default categories or user's own categories
    if (!category.isDefault && category.userId !== req.userId) return res.status(403).json({ error: 'Categoria não pertence ao usuário' });

    const parsedDate = new Date(date);

    const transaction = await prisma.transaction.create({
      data: {
        description,
        value,
        date: parsedDate,
        userId: req.userId,
        categoryId
      },
      include: { category: true }
    });

    return res.status(201).json({ ok: true, transaction });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /transactions/:id
 * Update a transaction (only owner can update)
 */
router.put('/:id', validate(updateSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const payload = req.body;

    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Transação não encontrada' });
    if (existing.userId !== req.userId) return res.status(403).json({ error: 'Sem permissão para editar esta transação' });

    if (payload.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: payload.categoryId } });
      if (!category) return res.status(400).json({ error: 'Categoria não encontrada' });
      if (!category.isDefault && category.userId !== req.userId) return res.status(403).json({ error: 'Categoria não pertence ao usuário' });
    }

    if (payload.date) payload.date = new Date(payload.date);

    const updated = await prisma.transaction.update({ where: { id }, data: payload, include: { category: true } });
    return res.json({ ok: true, transaction: updated });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /transactions/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.transaction.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Transação não encontrada' });
    if (existing.userId !== req.userId) return res.status(403).json({ error: 'Sem permissão para excluir esta transação' });

    await prisma.transaction.delete({ where: { id } });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
