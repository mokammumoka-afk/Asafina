import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { User } from '../models';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/auth/sync
// Called after Supabase Google login — syncs user to MongoDB
router.post('/sync', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token) return res.status(401).json({ message: 'Token مطلوب' });

    const { data: { user: supabaseUser }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !supabaseUser) return res.status(401).json({ message: 'Token غير صالح' });

    let user = await User.findOne({ supabaseUid: supabaseUser.id });

    if (!user) {
      const meta = supabaseUser.user_metadata || {};
      user = await User.create({
        supabaseUid: supabaseUser.id,
        name: meta.full_name || meta.name || 'مستخدم',
        email: supabaseUser.email || '',
        photoURL: meta.avatar_url || meta.picture || '',
        role: 'customer',
        points: 0,
      });
    }

    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      photoURL: user.photoURL,
      role: user.role,
      points: user.points,
    });
  } catch (err) {
    return res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?.id);
  if (!user) return res.status(404).json({ message: 'المستخدم غير موجود' });
  return res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    photoURL: user.photoURL,
    role: user.role,
    points: user.points,
  });
});

export default router;
