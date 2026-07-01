import { Router, Response } from 'express';
import { User, LoyaltySettings } from '../models';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/users - All users (super_admin only)
router.get('/', authenticate, requireRole('super_admin'), async (_req: AuthRequest, res: Response) => {
  const users = await User.find().sort('-createdAt');
  res.json(users);
});

// PATCH /api/users/:id/role (super_admin)
router.patch('/:id/role', authenticate, requireRole('super_admin'), async (req: AuthRequest, res: Response) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  if (!user) return res.status(404).json({ message: 'المستخدم غير موجود' });
  res.json(user);
});

// PATCH /api/users/:id/points (super_admin)
router.patch('/:id/points', authenticate, requireRole('super_admin'), async (req: AuthRequest, res: Response) => {
  const user = await User.findByIdAndUpdate(req.params.id, { points: req.body.points }, { new: true });
  if (!user) return res.status(404).json({ message: 'المستخدم غير موجود' });
  res.json(user);
});

// GET /api/users/loyalty - Get loyalty settings
router.get('/loyalty', async (_req, res: Response) => {
  let settings = await LoyaltySettings.findOne();
  if (!settings) settings = await LoyaltySettings.create({});
  res.json(settings);
});

// PUT /api/users/loyalty (super_admin)
router.put('/loyalty', authenticate, requireRole('super_admin'), async (req: AuthRequest, res: Response) => {
  let settings = await LoyaltySettings.findOne();
  if (!settings) {
    settings = await LoyaltySettings.create(req.body);
  } else {
    settings = await LoyaltySettings.findOneAndUpdate({}, req.body, { new: true });
  }
  res.json(settings);
});

// GET /api/users/riders - Get staff users for rider assignment (admin+)
router.get('/riders', authenticate, requireRole('super_admin', 'admin'), async (_req, res: Response) => {
  const riders = await User.find({ role: 'staff' }, 'name email photoURL');
  res.json(riders);
});

export default router;
