const express = require('express');
const { z } = require('zod');
const prisma = require('../lib/prisma');
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

// Protect all category routes
router.use(auth);

const createSchema = z.object({
  name: z.string().min(1),
  displayName: z.string().min(1),
  icon: z.string().optional(),
  background: z.string().optional(),
  isIncome: z.boolean()
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  displayName: z.string().min(1).optional(),
  icon: z.string().optional(),
  background: z.string().optional(),
  isIncome: z.boolean().optional()
});

/**
 * GET /categories
 * Returns default categories and authenticated user's custom categories
 * Example response:
 * { ok: true, categories: [ { id, name, displayName, icon, background, isIncome, isDefault, userId, createdAt, updatedAt } ] }
 */
router.get('/', async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        OR: [
          { isDefault: true },
          { userId: req.userId }
        ]
      },
      orderBy: { name: 'asc' }
    });

    return res.json({ ok: true, categories });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /categories
 * Create a custom category for the authenticated user
 * Example response:
 * { ok: true, category: { ... } }
 */
router.post('/', validate(createSchema), async (req, res, next) => {
  try {
    const { name, displayName, icon, background, isIncome } = req.body;
    const category = await prisma.category.create({
      data: {
        name,
        displayName,
        icon: icon || null,
        background: background || null,
        isIncome,
        isDefault: false,
        userId: req.userId
      }
    });

    return res.status(201).json({ ok: true, category });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /categories/:id
 * Edit a custom category (only if belongs to user and not default)
 * Example response:
 * { ok: true, category: { ... } }
 */
router.put('/:id', validate(updateSchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const payload = req.body;

    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) return res.status(404).json({ error: 'Categoria não encontrada' });
    if (category.isDefault) return res.status(400).json({ error: 'Categorias padrão não podem ser editadas' });
    if (category.userId !== req.userId) return res.status(403).json({ error: 'Sem permissão para editar esta categoria' });

    const updated = await prisma.category.update({ where: { id }, data: payload });
    return res.json({ ok: true, category: updated });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /categories/:id
 * Delete a custom category (cannot delete default categories)
 * Example responses:
 * { error: "Categorias padrão não podem ser excluídas" }
 * { ok: true }
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) return res.status(404).json({ error: 'Categoria não encontrada' });
    if (category.isDefault) return res.status(400).json({ error: 'Categorias padrão não podem ser excluídas' });
    if (category.userId !== req.userId) return res.status(403).json({ error: 'Sem permissão para excluir esta categoria' });

    await prisma.category.delete({ where: { id } });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
