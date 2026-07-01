import { Router, Request, Response } from 'express';
import { MenuItem, MenuCategory } from '../models';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/menu/categories
router.get('/categories', async (_req: Request, res: Response) => {
  const categories = await MenuCategory.find().sort('order');
  res.json(categories);
});

// GET /api/menu/items
router.get('/items', async (req: Request, res: Response) => {
  const { category, featured, search } = req.query;
  const filter: Record<string, unknown> = { available: true };

  if (category) filter.categoryId = category;
  if (featured === 'true') filter.featured = true;
  if (search) {
    filter.$or = [
      { nameAr: { $regex: search, $options: 'i' } },
      { name: { $regex: search, $options: 'i' } },
    ];
  }

  const items = await MenuItem.find(filter).populate('categoryId');
  res.json(items);
});

// GET /api/menu/items/:id
router.get('/items/:id', async (req: Request, res: Response) => {
  const item = await MenuItem.findById(req.params.id).populate('categoryId');
  if (!item) return res.status(404).json({ message: 'الصنف غير موجود' });
  res.json(item);
});

// POST /api/menu/items (admin+)
router.post('/items', authenticate, requireRole('super_admin', 'admin'), async (req: AuthRequest, res: Response) => {
  const item = await MenuItem.create(req.body);
  res.status(201).json(item);
});

// PUT /api/menu/items/:id (admin+)
router.put('/items/:id', authenticate, requireRole('super_admin', 'admin'), async (req: Request, res: Response) => {
  const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) return res.status(404).json({ message: 'الصنف غير موجود' });
  res.json(item);
});

// DELETE /api/menu/items/:id (admin+)
router.delete('/items/:id', authenticate, requireRole('super_admin', 'admin'), async (req: Request, res: Response) => {
  await MenuItem.findByIdAndDelete(req.params.id);
  res.json({ message: 'تم حذف الصنف' });
});

// POST /api/menu/categories (super_admin only)
router.post('/categories', authenticate, requireRole('super_admin'), async (req: Request, res: Response) => {
  const cat = await MenuCategory.create(req.body);
  res.status(201).json(cat);
});

export default router;
